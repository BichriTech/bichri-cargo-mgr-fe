import { afterNextRender, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { catchError, forkJoin, of } from 'rxjs';
import { Client } from '../../../classes/client';
import { canBePaid } from '../../../classes/package';
import { PAYMENT_METHODS } from '../../../classes/payment';
import { ClientService } from '../../../services/client.service';
import { ErrorService } from '../../../services/error.service';
import { PackageService } from '../../../services/package.service';
import { PaymentService } from '../../../services/payment.service';
import { amountInWords, formatMoney } from '../../../shared/money';
import { today } from '../../../shared/today';
import { PackagePickerComponent, PayablePackage } from '../package-picker/package-picker.component';

@Component({
  selector: 'app-save-payment',
  imports: [ReactiveFormsModule, RouterLink, PackagePickerComponent],
  templateUrl: './save-payment.component.html',
  styleUrl: './save-payment.component.css',
})
export class SavePaymentComponent {

  private fb = inject(FormBuilder);
  private paymentServ = inject(PaymentService);
  private packageServ = inject(PackageService);
  private clientServ = inject(ClientService);
  private toasterServ = inject(ToastrService);
  private errorServ = inject(ErrorService);
  private aRoute = inject(ActivatedRoute);
  private router = inject(Router);

  methods = PAYMENT_METHODS;
  packages = signal<PayablePackage[]>([]);
  selectedPackage = signal<PayablePackage | null>(null);
  status = signal<'loading' | 'ready' | 'failed'>('loading');
  saving = signal(false);

  // The backend creates the invoice number and the RECEIVED status
  paymentForm: FormGroup = this.fb.group({
    packageCode: ['', Validators.required],
    invoiceDate: ['', Validators.required],
    totalAmount: [null, [Validators.required, Validators.min(0.01), Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
    paymentMethod: ['', Validators.required]
  });

  private amount = toSignal<number | null>(this.paymentForm.controls['totalAmount'].valueChanges, { initialValue: null });

  amountWords = computed(() => {
    const amount = this.amount();
    return amount && this.paymentForm.controls['totalAmount'].valid ? amountInWords(amount) : '';
  });

  // The backend marks the package as paid whatever the amount is
  amountWarning = computed(() => {
    const amount = this.amount();
    const price = this.selectedPackage()?.price;
    if (!amount || !price || amount === price) {
      return '';
    }
    return `The package price is ${formatMoney(price)}. It will still be marked as paid.`;
  });

  constructor() {
    // The app uses server rendering, so wait for the browser to call the APIs
    afterNextRender(() => this.loadPackages());
  }

  loadPackages(): void {
    this.status.set('loading');

    forkJoin({
      packages: this.packageServ.getAllPackages(),
      // Without the client service, the form still shows the client codes
      clients: this.clientServ.getAllClients().pipe(catchError(() => of<Client[]>([])))
    }).subscribe({
      next: ({ packages, clients }) => {
        const names = new Map(
          (clients ?? []).map(c => [`${c.codeClient}`, `${c.firstName} ${c.lastName}`])
        );
        this.packages.set((packages ?? [])
          .filter(canBePaid)
          .map(p => ({ ...p, clientName: names.get(p.codeClient) ?? p.codeClient })));
        this.paymentForm.patchValue({ invoiceDate: today() });
        this.choosePackageFromLink();
        this.status.set('ready');
      },
      error: error => {
        this.status.set('failed');
        this.errorServ.displayError(error);
      }
    });
  }

  // The Pay button of the packages list opens /payments/new?package=PCK-1-00-1
  private choosePackageFromLink(): void {
    const code = this.aRoute.snapshot.queryParamMap.get('package');
    if (!code) {
      return;
    }

    const cargoPackage = this.packages().find(p => p.packageCode === code);
    if (cargoPackage) {
      this.choosePackage(cargoPackage);
    } else {
      this.toasterServ.warning(`Package ${code} was not found, or is already paid.`, 'New payment');
    }
  }

  choosePackage(cargoPackage: PayablePackage | null): void {
    this.selectedPackage.set(cargoPackage);
    this.paymentForm.patchValue({
      packageCode: cargoPackage?.packageCode ?? '',
      totalAmount: cargoPackage?.price || null
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.paymentForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  savingPayment(): void {
    if (this.saving()) {
      return;
    }

    if (this.paymentForm.invalid) {
      // Show the error under every field that needs fixing
      this.paymentForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const values = this.paymentForm.value;

    this.paymentServ.savePayment({
      ...values,
      // At noon, the day stays the same in the USA and in Senegal
      invoiceDate: `${values.invoiceDate}T12:00:00Z`,
      amountInLetter: amountInWords(values.totalAmount),
      codeClient: this.selectedPackage()?.codeClient
    }).subscribe({
      next: payment => {
        this.toasterServ.success(`Payment ${payment.invoiceNumber} saved.`, 'Saving payment');
        this.router.navigate(['/payments']);
      },
      error: error => {
        // The form keeps its values so the user can try again
        this.errorServ.displayError(error);
        this.saving.set(false);
      }
    });
  }
}
