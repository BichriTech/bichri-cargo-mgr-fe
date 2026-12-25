import { Component, inject, OnInit, signal } from '@angular/core';
import {FormBuilder, FormGroup, Validators, ReactiveFormsModule} from '@angular/forms';
import { Client } from '../../../classes/client';
import { ClientService } from '../../../services/client.service';
import { ToastrService } from 'ngx-toastr';
import { ErrorService } from '../../../services/error.service';

@Component({
  selector: 'app-save-clients',
  imports: [
    ReactiveFormsModule
  ],
  templateUrl: './save-clients.component.html',
  styleUrl: './save-clients.component.css',
})
export class SaveClientsComponent implements OnInit{

  private fb = inject(FormBuilder);
  private clientServ = inject(ClientService);
  private toasterServ = inject(ToastrService);
  private errorServ = inject(ErrorService);

  clientForm!: FormGroup;
  clientObj: Client = new Client();
  saving = signal(false);

  ngOnInit(): void {
    this.clientForm = this.fb.group({
      firstName: [this.clientObj.firstName, [Validators.required, Validators.minLength(2)]],
      lastName: [this.clientObj.lastName, [Validators.required, Validators.minLength(2)]],
      phone: [this.clientObj.phone, [Validators.required, Validators.minLength(10)]],
      email: [this.clientObj.email, [Validators.required, Validators.email]]
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.clientForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  savingClient(): void {
    if (this.saving()) {
      return;
    }

    if (this.clientForm.invalid) {
      // Show the error under every field that needs fixing
      this.clientForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);

    this.clientServ.saveClient(this.clientForm.value).subscribe({
      next: () => {
        this.toasterServ.success('Client saved successfully.', 'Saving Clients');
        this.clientForm.reset();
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
