import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Client } from '../../../classes/client';
import { ClientService } from '../../../services/client.service';
import { ErrorService } from '../../../services/error.service';

@Component({
  selector: 'app-clients-update',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './clients-update.component.html',
  styleUrl: './clients-update.component.css',
})
export class ClientsUpdateComponent implements OnInit {

  private fb = inject(FormBuilder);
  private clientServ = inject(ClientService);
  private toasterServ = inject(ToastrService);
  private errorServ = inject(ErrorService);
  private router = inject(Router);
  private aRoute = inject(ActivatedRoute);

  clientId = Number(this.aRoute.snapshot.params['id']);
  client = signal<Client | null>(null);
  status = signal<'loading' | 'ready' | 'notFound' | 'failed'>('loading');
  saving = signal(false);

  clientForm: FormGroup = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.minLength(10)]],
    email: ['', [Validators.required, Validators.email]]
  });

  ngOnInit(): void {
    this.loadClient();
  }

  loadClient(): void {
    this.status.set('loading');

    this.clientServ.getClientById(this.clientId).subscribe({
      next: client => {
        if (!client) {
          this.status.set('notFound');
          return;
        }
        this.client.set(client);
        this.clientForm.patchValue(client);
        this.status.set('ready');
      },
      error: error => {
        this.status.set('failed');
        this.errorServ.displayError(error);
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.clientForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  updatingClient(): void {
    if (this.saving()) {
      return;
    }

    if (this.clientForm.invalid) {
      // Show the error under every field that needs fixing
      this.clientForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);

    // Keep the values that are not in the form, like codeClient
    const updatedClient = { ...this.client(), ...this.clientForm.value };

    this.clientServ.updateClient(this.clientId, updatedClient).subscribe({
      next: () => {
        this.toasterServ.success('Client updated successfully.', 'Updating client');
        this.router.navigate(['/clients']);
      },
      error: error => {
        // The form keeps its values so the user can try again
        this.errorServ.displayError(error);
        this.saving.set(false);
      }
    });
  }
}
