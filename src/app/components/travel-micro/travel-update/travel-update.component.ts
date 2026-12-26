import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { forkJoin } from 'rxjs';
import { Provider } from '../../../classes/provider';
import { Travel, TRAVEL_PLACES } from '../../../classes/travel';
import { ErrorService } from '../../../services/error.service';
import { ProviderService } from '../../../services/provider.service';
import { TravelService } from '../../../services/travel.service';
import { travelRules } from '../travel-rules';

@Component({
  selector: 'app-travel-update',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './travel-update.component.html',
  styleUrl: './travel-update.component.css',
})
export class TravelUpdateComponent implements OnInit {

  private fb = inject(FormBuilder);
  private travelServ = inject(TravelService);
  private providerServ = inject(ProviderService);
  private toasterServ = inject(ToastrService);
  private errorServ = inject(ErrorService);
  private router = inject(Router);
  private aRoute = inject(ActivatedRoute);

  travelId = Number(this.aRoute.snapshot.params['id']);
  travel = signal<Travel | null>(null);
  places = TRAVEL_PLACES;
  providers = signal<Provider[]>([]);
  status = signal<'loading' | 'ready' | 'failed'>('loading');
  saving = signal(false);

  travelForm: FormGroup = this.fb.group({
    codeProvider: ['', Validators.required],
    origin: ['', Validators.required],
    destination: ['', Validators.required],
    departureDate: ['', Validators.required],
    arrivalDate: ['', Validators.required]
  }, { validators: travelRules });

  ngOnInit(): void {
    this.loadTravel();
  }

  loadTravel(): void {
    this.status.set('loading');

    forkJoin({
      travel: this.travelServ.getTravelById(this.travelId),
      providers: this.providerServ.getAllProviders()
    }).subscribe({
      next: ({ travel, providers }) => {
        this.providers.set(
          [...(providers ?? [])].sort((a, b) => this.fullName(a).localeCompare(this.fullName(b)))
        );
        this.travel.set(travel);
        this.travelForm.patchValue({
          codeProvider: providers?.some(p => p.codeProvider === travel.codeProvider) ? travel.codeProvider : '',
          origin: this.placeValue(travel.origin),
          destination: this.placeValue(travel.destination),
          departureDate: travel.departureDate,
          arrivalDate: travel.arrivalDate
        });
        this.status.set('ready');
      },
      error: error => {
        this.status.set('failed');
        this.errorServ.displayError(error);
      }
    });
  }

  // Older travels can say "Senegal" where the list uses "SENEGAL"
  private placeValue(place: string): string {
    return this.places.find(p => p.value === place?.toUpperCase())?.value ?? '';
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

  updatingTravel(): void {
    if (this.saving()) {
      return;
    }

    if (this.travelForm.invalid) {
      // Show the error under every field that needs fixing
      this.travelForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);

    // Keep the values that are not in the form, like the status
    const updatedTravel = { ...this.travel(), ...this.travelForm.value };

    this.travelServ.updateTravel(this.travelId, updatedTravel).subscribe({
      next: () => {
        this.toasterServ.success(`Travel ${this.travel()?.travelCode} updated.`, 'Updating travel');
        this.router.navigate(['/travels']);
      },
      error: error => {
        // The form keeps its values so the user can try again
        this.errorServ.displayError(error);
        this.saving.set(false);
      }
    });
  }
}
