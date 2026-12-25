import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Provider } from '../../../classes/provider';
import { ProviderService } from '../../../services/provider.service';
import { ErrorService } from '../../../services/error.service';

@Component({
  selector: 'app-providers-update',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './providers-update.component.html',
  styleUrl: './providers-update.component.css',
})
export class ProvidersUpdateComponent implements OnInit {

  private fb = inject(FormBuilder);
  private providerServ = inject(ProviderService);
  private toasterServ = inject(ToastrService);
  private errorServ = inject(ErrorService);
  private router = inject(Router);
  private aRoute = inject(ActivatedRoute);

  providerId = Number(this.aRoute.snapshot.params['id']);
  provider = signal<Provider | null>(null);
  status = signal<'loading' | 'ready' | 'notFound' | 'failed'>('loading');
  saving = signal(false);

  providerForm: FormGroup = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.minLength(10)]],
    email: ['', [Validators.required, Validators.email]],
    snAddress: ['', [Validators.required, Validators.minLength(5)]],
    usAddress: ['', [Validators.required, Validators.minLength(5)]]
  });

  ngOnInit(): void {
    this.loadProvider();
  }

  loadProvider(): void {
    this.status.set('loading');

    this.providerServ.getProviderById(this.providerId).subscribe({
      next: provider => {
        if (!provider) {
          this.status.set('notFound');
          return;
        }
        this.provider.set(provider);
        this.providerForm.patchValue(provider);
        this.status.set('ready');
      },
      error: error => {
        this.status.set('failed');
        this.errorServ.displayError(error);
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.providerForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  updatingProvider(): void {
    if (this.saving()) {
      return;
    }

    if (this.providerForm.invalid) {
      // Show the error under every field that needs fixing
      this.providerForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);

    // Keep the values that are not in the form, like codeProvider
    const updatedProvider = { ...this.provider(), ...this.providerForm.value };

    this.providerServ.updateProvider(this.providerId, updatedProvider).subscribe({
      next: () => {
        this.toasterServ.success('Provider updated successfully.', 'Updating provider');
        this.router.navigate(['/providers']);
      },
      error: error => {
        // The form keeps its values so the user can try again
        this.errorServ.displayError(error);
        this.saving.set(false);
      }
    });
  }
}
