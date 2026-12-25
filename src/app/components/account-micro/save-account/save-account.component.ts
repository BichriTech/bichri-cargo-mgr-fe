import { afterNextRender, Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { forkJoin } from 'rxjs';
import { Provider } from '../../../classes/provider';
import { AccountService } from '../../../services/account.service';
import { ErrorService } from '../../../services/error.service';
import { ProviderService } from '../../../services/provider.service';

@Component({
  selector: 'app-save-account',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './save-account.component.html',
  styleUrl: './save-account.component.css',
})
export class SaveAccountComponent {

  private fb = inject(FormBuilder);
  private accountServ = inject(AccountService);
  private providerServ = inject(ProviderService);
  private toasterServ = inject(ToastrService);
  private errorServ = inject(ErrorService);

  // Only the providers who don't have an account yet
  providers = signal<Provider[]>([]);
  status = signal<'loading' | 'ready' | 'failed'>('loading');
  saving = signal(false);

  // The backend creates the account number and the date
  accountForm: FormGroup = this.fb.group({
    codeProvider: ['', Validators.required],
    // 0 or more, with at most 2 decimals
    balance: [null, [Validators.required, Validators.pattern(/^\d+(\.\d{1,2})?$/)]]
  });

  constructor() {
    // The app uses server rendering, so wait for the browser to call the APIs
    afterNextRender(() => this.loadProviders());
  }

  loadProviders(): void {
    this.status.set('loading');

    forkJoin({
      providers: this.providerServ.getAllProviders(),
      accounts: this.accountServ.getAllAccounts()
    }).subscribe({
      next: ({ providers, accounts }) => {
        const taken = new Set((accounts ?? []).map(account => account.codeProvider));
        this.providers.set(
          (providers ?? [])
            .filter(provider => !taken.has(provider.codeProvider))
            .sort((a, b) => this.fullName(a).localeCompare(this.fullName(b)))
        );
        this.status.set('ready');
      },
      error: error => {
        this.status.set('failed');
        this.errorServ.displayError(error);
      }
    });
  }

  fullName(provider: Provider): string {
    return `${provider.firstName} ${provider.lastName}`;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.accountForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  savingAccount(): void {
    if (this.saving()) {
      return;
    }

    if (this.accountForm.invalid) {
      // Show the error under every field that needs fixing
      this.accountForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const newAccount = this.accountForm.value;

    this.accountServ.saveAccount(newAccount).subscribe({
      next: () => {
        this.toasterServ.success('Account saved successfully.', 'Saving account');
        // This provider now has an account, so remove it from the list
        this.providers.update(list => list.filter(p => p.codeProvider !== newAccount.codeProvider));
        this.accountForm.reset({ codeProvider: '', balance: null });
        this.saving.set(false);
      },
      error: error => {
        // The form keeps its values so the user can try again
        this.errorServ.displayError(error);
        this.saving.set(false);
      }
    });
  }
}
