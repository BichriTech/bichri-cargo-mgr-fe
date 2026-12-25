import { afterNextRender, Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Provider } from '../../../classes/provider';
import { TRAVEL_PLACES } from '../../../classes/travel';
import { ErrorService } from '../../../services/error.service';
import { ProviderService } from '../../../services/provider.service';
import { TravelService } from '../../../services/travel.service';

// Rules that compare two fields
function travelRules(form: AbstractControl): ValidationErrors | null {
  const { departureDate, arrivalDate, origin, destination } = form.value;
  const errors: ValidationErrors = {};

  if (departureDate && arrivalDate && arrivalDate < departureDate) {
    errors['arrivalBeforeDeparture'] = true;
  }
  if (origin && origin === destination) {
    errors['samePlace'] = true;
  }
  return Object.keys(errors).length ? errors : null;
}

@Component({
  selector: 'app-save-travel',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './save-travel.component.html',
  styleUrl: './save-travel.component.css',
})
export class SaveTravelComponent {

  private fb = inject(FormBuilder);
  private travelServ = inject(TravelService);
  private providerServ = inject(ProviderService);
  private toasterServ = inject(ToastrService);
  private errorServ = inject(ErrorService);

  places = TRAVEL_PLACES;
  providers = signal<Provider[]>([]);
  status = signal<'loading' | 'ready' | 'failed'>('loading');
  saving = signal(false);

  // The backend creates the travel code, the date and the OPENED status
  private emptyForm = { codeProvider: '', origin: '', destination: '', departureDate: '', arrivalDate: '' };

  travelForm: FormGroup = this.fb.group({
    codeProvider: ['', Validators.required],
    origin: ['', Validators.required],
    destination: ['', Validators.required],
    departureDate: ['', Validators.required],
    arrivalDate: ['', Validators.required]
  }, { validators: travelRules });

  constructor() {
    // The app uses server rendering, so wait for the browser to call the API
    afterNextRender(() => this.loadProviders());
  }

  loadProviders(): void {
    this.status.set('loading');

    this.providerServ.getAllProviders().subscribe({
      next: providers => {
        this.providers.set(
          [...(providers ?? [])].sort((a, b) => this.fullName(a).localeCompare(this.fullName(b)))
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

  // A field is also invalid when it breaks a rule shared with another field
  isFieldInvalid(fieldName: string, formError?: string): boolean {
    const field = this.travelForm.get(fieldName);
    return !!field
      && (field.dirty || field.touched)
      && (field.invalid || (!!formError && this.travelForm.hasError(formError)));
  }

  savingTravel(): void {
    if (this.saving()) {
      return;
    }

    if (this.travelForm.invalid) {
      // Show the error under every field that needs fixing
      this.travelForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);

    this.travelServ.saveTravel(this.travelForm.value).subscribe({
      next: travel => {
        this.saving.set(false);

        // The backend answers 208 when the travel already exists. Angular sees
        // that as a success, so check that a travel really came back.
        if (!travel?.travelCode) {
          this.errorServ.displayError({ error: travel });
          return;
        }
        this.toasterServ.success(`Travel ${travel.travelCode} scheduled.`, 'Saving travel');
        this.travelForm.reset(this.emptyForm);
      },
      error: error => {
        // The form keeps its values so the user can try again
        this.errorServ.displayError(error);
        this.saving.set(false);
      }
    });
  }
}
