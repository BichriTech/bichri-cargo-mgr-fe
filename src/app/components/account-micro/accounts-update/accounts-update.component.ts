import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AccountDetails, AccountService } from '../../../services/account.service';
import { ErrorService } from '../../../services/error.service';

@Component({
  selector: 'app-accounts-update',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './accounts-update.component.html',
  styleUrl: './accounts-update.component.css',
})
export class AccountsUpdateComponent implements OnInit {

  private fb = inject(FormBuilder);
  private accountServ = inject(AccountService);
  private toasterServ = inject(ToastrService);
  private errorServ = inject(ErrorService);
  private router = inject(Router);
  private aRoute = inject(ActivatedRoute);

  accountId = Number(this.aRoute.snapshot.params['id']);
  details = signal<AccountDetails | null>(null);
  status = signal<'loading' | 'ready' | 'failed'>('loading');
  saving = signal(false);

  // Only the balance can change. An amount has at most 2 decimals.
  accountForm: FormGroup = this.fb.group({
    balance: [null, [Validators.required, Validators.pattern(/^-?\d+(\.\d{1,2})?$/)]]
  });

  ngOnInit(): void {
    this.loadAccount();
  }

  loadAccount(): void {
    this.status.set('loading');

    this.accountServ.getAccountById(this.accountId).subscribe({
      next: details => {
        this.details.set(details);
        this.accountForm.patchValue({ balance: details.accountDto.balance });
        this.status.set('ready');
      },
      error: error => {
        this.status.set('failed');
        this.errorServ.displayError(error);
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.accountForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  updatingAccount(): void {
    if (this.saving()) {
      return;
    }

    if (this.accountForm.invalid) {
      this.accountForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);

    // Keep the account number and the provider as they are
    const updatedAccount = { ...this.details()?.accountDto, ...this.accountForm.value };

    this.accountServ.updateAccount(this.accountId, updatedAccount).subscribe({
      next: () => {
        this.toasterServ.success(`Account ${updatedAccount.accountNumber} updated.`, 'Updating account');
        this.router.navigate(['/accounts']);
      },
      error: error => {
        // The form keeps its value so the user can try again
        this.errorServ.displayError(error);
        this.saving.set(false);
      }
    });
  }
}
