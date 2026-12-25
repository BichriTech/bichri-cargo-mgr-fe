import { Component, inject, OnInit, signal } from '@angular/core';
import {FormBuilder, FormGroup, Validators, ReactiveFormsModule} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Provider } from '../../../classes/provider';
import { ProviderService } from '../../../services/provider.service';
import { ToastrService } from 'ngx-toastr';
import { ErrorService } from '../../../services/error.service';

@Component({
  selector: 'app-save-providers',
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './save-providers.component.html',
  styleUrl: './save-providers.component.css',
})
export class SaveProvidersComponent implements OnInit{

  private fb = inject(FormBuilder);
  private providerServ = inject(ProviderService);
  private toasterServ = inject(ToastrService);
  private errorServ = inject(ErrorService);

  providerForm!: FormGroup;
  providerObj: Provider = new Provider();
  saving = signal(false);

  ngOnInit(): void {
    this.providerForm = this.fb.group({
      firstName: [this.providerObj.firstName, [Validators.required, Validators.minLength(2)]],
      lastName: [this.providerObj.lastName, [Validators.required, Validators.minLength(2)]],
      phone: [this.providerObj.phone, [Validators.required, Validators.minLength(10)]],
      email: [this.providerObj.email, [Validators.required, Validators.email]],
      snAddress: [this.providerObj.snAddress, [Validators.required, Validators.minLength(5)]],
      usAddress: [this.providerObj.usAddress, [Validators.required, Validators.minLength(5)]]
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.providerForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  savingProvider(): void {
    if (this.saving()) {
      return;
    }

    if (this.providerForm.invalid) {
      // Show the error under every field that needs fixing
      this.providerForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);

    this.providerServ.saveProvider(this.providerForm.value).subscribe({
      next: () => {
        this.toasterServ.success('Provider saved successfully.', 'Saving Providers');
        this.providerForm.reset();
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
