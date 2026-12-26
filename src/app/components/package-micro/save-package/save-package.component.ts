import { afterNextRender, Component, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { forkJoin, map, of, switchMap, tap } from 'rxjs';
import { Client } from '../../../classes/client';
import { CargoPackage } from '../../../classes/package';
import { Travel } from '../../../classes/travel';
import { ClientService } from '../../../services/client.service';
import { ErrorService } from '../../../services/error.service';
import { PackageService } from '../../../services/package.service';
import { TravelService } from '../../../services/travel.service';
import { today } from '../../../shared/today';
import { formatDate, placeLabel } from '../../../shared/travel-format';
import { ClientPickerComponent } from '../client-picker/client-picker.component';
import { PhotoInputComponent } from '../photo-input/photo-input.component';

// Adds a new package, or edits one when the address is /packages/edit/:id
@Component({
  selector: 'app-save-package',
  imports: [ReactiveFormsModule, RouterLink, ClientPickerComponent, PhotoInputComponent],
  templateUrl: './save-package.component.html',
  styleUrl: './save-package.component.css',
})
export class SavePackageComponent {

  private fb = inject(FormBuilder);
  private packageServ = inject(PackageService);
  private clientServ = inject(ClientService);
  private travelServ = inject(TravelService);
  private toasterServ = inject(ToastrService);
  private errorServ = inject(ErrorService);
  private aRoute = inject(ActivatedRoute);
  private router = inject(Router);

  private photoInput = viewChild(PhotoInputComponent);
  private photo: Blob | null = null;
  // Where the backend stored the photo, so a second try doesn't upload it again
  private photoPath: string | null = null;

  // Empty for a new package
  packageId: string | null = this.aRoute.snapshot.paramMap.get('id');
  editing = !!this.packageId;
  current = signal<CargoPackage | null>(null);
  savedPhoto = signal<string | null>(null);

  clients = signal<Client[]>([]);
  selectedClient = signal<Client | null>(null);
  travels = signal<Travel[]>([]);
  status = signal<'loading' | 'ready' | 'notFound' | 'failed'>('loading');
  saving = signal(false);

  // The backend creates the package code and the PENDING status
  packageForm: FormGroup = this.fb.group({
    codeClient: ['', Validators.required],
    travelCode: ['', Validators.required],
    details: ['', [Validators.required, Validators.maxLength(255)]],
    receiveDate: ['', Validators.required],
    nbPackage: [1, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    weight: [null, [Validators.required, Validators.min(0.01), Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
    price: [null, [Validators.required, Validators.pattern(/^\d+(\.\d{1,2})?$/)]]
  });

  constructor() {
    // The app uses server rendering, so wait for the browser to call the APIs
    afterNextRender(() => this.loadLists());
  }

  loadLists(): void {
    this.status.set('loading');

    forkJoin({
      clients: this.clientServ.getAllClients(),
      travels: this.travelServ.getAllTravels(),
      current: this.packageId ? this.packageServ.getPackageById(this.packageId) : of(undefined)
    }).subscribe({
      next: ({ clients, travels, current }) => {
        if (this.editing && !current) {
          this.status.set('notFound');
          return;
        }

        // The backend finds the client by its code, so a client without one can't be used
        this.clients.set((clients ?? [])
          .filter(client => client.codeClient)
          .sort((a, b) => this.clientName(a).localeCompare(this.clientName(b))));
        // Only open travels, and the one this package is already in
        this.travels.set((travels ?? [])
          .filter(travel => travel.status === 'OPENED' || travel.travelCode === current?.travelCode)
          .sort((a, b) => a.departureDate.localeCompare(b.departureDate)));
        if (current) {
          this.showPackage(current);
        } else {
          this.packageForm.patchValue({ receiveDate: today() });
          this.chooseClientFromLink();
        }
        this.status.set('ready');
      },
      error: error => {
        this.status.set('failed');
        this.errorServ.displayError(error);
      }
    });
  }

  private showPackage(current: CargoPackage): void {
    this.current.set(current);
    this.photoPath = current.packageImage;
    this.savedPhoto.set(this.packageServ.imageUrl(current));
    this.packageForm.patchValue({
      travelCode: this.travels().some(t => t.travelCode === current.travelCode) ? current.travelCode : '',
      details: current.details ?? '',
      receiveDate: current.receiveDate ?? '',
      nbPackage: current.nbPackage,
      weight: current.weight,
      price: current.price
    });
    this.chooseClient(this.clients().find(c => c.codeClient === current.codeClient) ?? null);
  }

  // The package button of the clients list opens /packages/new?client=6
  private chooseClientFromLink(): void {
    const clientId = Number(this.aRoute.snapshot.queryParamMap.get('client'));
    if (!clientId) {
      return;
    }

    const client = this.clients().find(c => c.id === clientId);
    if (client) {
      this.chooseClient(client);
    } else {
      this.toasterServ.warning('This client was not found, or has no client code.', 'New package');
    }
  }

  chooseClient(client: Client | null): void {
    this.selectedClient.set(client);
    this.packageForm.patchValue({ codeClient: client?.codeClient ?? '' });
  }

  clientName(client: Client): string {
    return `${client.firstName} ${client.lastName}`;
  }

  travelName(travel: Travel): string {
    return `${placeLabel(travel.origin)} to ${placeLabel(travel.destination)}, `
      + `${formatDate(travel.departureDate)} (${travel.travelCode})`;
  }

  photoChanged(photo: Blob | null): void {
    this.photo = photo;
    this.photoPath = null;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.packageForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  savingPackage(): void {
    if (this.saving()) {
      return;
    }

    if (this.packageForm.invalid) {
      // Show the error under every field that needs fixing
      this.packageForm.markAllAsTouched();
      return;
    }

    if (this.photoInput()?.camera() === 'on') {
      this.toasterServ.info('Take the photo or close the camera first.', 'Camera open');
      return;
    }

    this.saving.set(true);
    const values = this.packageForm.value;

    // Send the photo first, then the package with the place of its photo
    this.sendPhoto().pipe(
      switchMap(packageImage => this.packageId
        // Keep the values that are not in the form, like the code and the status
        ? this.packageServ.updatePackage(this.packageId, { ...this.current(), ...values, packageImage })
        : this.packageServ.savePackage({ ...values, packageImage }))
    ).subscribe({
      next: saved => {
        this.saving.set(false);

        // The backend answers 208 when the package already exists. Angular sees
        // that as a success, so check that a package really came back.
        if (!saved?.packageCode) {
          this.errorServ.displayError({ error: saved });
          return;
        }
        if (this.editing) {
          this.toasterServ.success(`Package ${saved.packageCode} updated.`, 'Updating package');
          this.router.navigate(['/packages']);
          return;
        }
        this.toasterServ.success(`Package ${saved.packageCode} saved.`, 'Saving package');
        // Keep the travel, to add the next package faster
        this.selectedClient.set(null);
        this.packageForm.reset({
          codeClient: '', travelCode: values.travelCode, details: '',
          receiveDate: today(), nbPackage: 1, weight: null, price: null
        });
        this.photoInput()?.removePhoto();
      },
      error: error => {
        // The form keeps its values so the user can try again
        this.errorServ.displayError(error);
        this.saving.set(false);
      }
    });
  }

  private sendPhoto() {
    if (!this.photo || this.photoPath) {
      return of(this.photoPath);
    }
    return this.packageServ.uploadImage(this.photo).pipe(
      map(path => path.trim()),
      tap(path => this.photoPath = path)
    );
  }
}
