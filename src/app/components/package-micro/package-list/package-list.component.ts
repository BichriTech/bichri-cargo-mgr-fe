import { afterNextRender, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef } from 'ag-grid-community';
import { catchError, forkJoin, of } from 'rxjs';
import { Client } from '../../../classes/client';
import { CargoPackage, PACKAGE_STATUS_LABELS } from '../../../classes/package';
import { ClientService } from '../../../services/client.service';
import { ErrorService } from '../../../services/error.service';
import { PackageService } from '../../../services/package.service';
import { gridTheme } from '../../../shared/grid-theme';
import { formatMoney } from '../../../shared/money';
import { formatDate } from '../../../shared/travel-format';
import { ActionCellRenderPackageComponent } from '../action-cell-render-package/action-cell-render-package.component';

// One line of the table: the package with its client's name
interface PackageRow extends CargoPackage {
  clientName: string;
}

@Component({
  selector: 'app-package-list',
  imports: [AgGridAngular, RouterLink],
  templateUrl: './package-list.component.html',
  styleUrl: './package-list.component.css',
})
export class PackageListComponent {

  private packageServ = inject(PackageService);
  private clientServ = inject(ClientService);
  private errorServ = inject(ErrorService);
  private router = inject(Router);

  packageList = signal<PackageRow[]>([]);
  loading = signal(true);
  loadFailed = signal(false);
  searchText = signal('');
  inBrowser = signal(false);

  theme = gridTheme;

  colDefs: ColDef<PackageRow>[] = [
    { field: 'packageCode', headerName: 'Package code', minWidth: 160 },
    { field: 'clientName', headerName: 'Client', minWidth: 170 },
    {
      field: 'receiveDate',
      headerName: 'Received',
      minWidth: 165,
      sort: 'desc',
      // Sorts by the real date, but shows and searches "May 29, 2026"
      valueFormatter: params => formatDate(params.value),
      filterValueGetter: params => formatDate(params.data?.receiveDate ?? ''),
    },
    {
      field: 'weight',
      headerName: 'Weight',
      minWidth: 120,
      filter: 'agNumberColumnFilter',
      valueFormatter: params => `${params.value ?? 0} lb`,
    },
    {
      field: 'price',
      headerName: 'Price',
      minWidth: 120,
      filter: 'agNumberColumnFilter',
      valueFormatter: params => formatMoney(params.value),
    },
    {
      field: 'packageStatus',
      headerName: 'Status',
      minWidth: 125,
      valueFormatter: params => PACKAGE_STATUS_LABELS[params.value] ?? params.value ?? '',
      filterValueGetter: params => PACKAGE_STATUS_LABELS[params.data?.packageStatus ?? ''] ?? '',
    },
    { field: 'details', headerName: 'Description', minWidth: 230 },
    { field: 'nbPackage', headerName: 'Quantity', minWidth: 130, filter: 'agNumberColumnFilter' },
    { field: 'travelCode', headerName: 'Travel', minWidth: 160 },
    {
      colId: 'actions',
      headerName: 'Actions',
      cellRenderer: ActionCellRenderPackageComponent,
      sortable: false,
      filter: false,
      resizable: false,
      flex: 0,
      width: 155,
      minWidth: 155,
      // On wide screens, keep the buttons visible while the table scrolls
      pinned: typeof window !== 'undefined' && window.innerWidth >= 992 ? 'right' : null,
    },
  ];

  defaultColDef: ColDef = {
    flex: 1,
    minWidth: 150,
    filter: 'agTextColumnFilter',
  };

  pageSizeSelector: number[] | boolean = [10, 25, 50];

  localeText = {
    noRowsToShow: 'No packages yet.',
    noMatchingRows: 'No packages match your search.',
  };

  gridContext = {
    componentParent: this
  };

  constructor() {
    // The app uses server rendering. The grid and the API calls
    // must wait until the page is in the browser.
    afterNextRender(() => {
      this.inBrowser.set(true);
      this.displayPackages();
    });
  }

  displayPackages(): void {
    this.loading.set(true);
    this.loadFailed.set(false);

    forkJoin({
      packages: this.packageServ.getAllPackages(),
      // Without the client service, the list still shows the client codes
      clients: this.clientServ.getAllClients().pipe(catchError(() => of<Client[]>([])))
    }).subscribe({
      next: ({ packages, clients }) => {
        const names = new Map(
          (clients ?? []).map(c => [`${c.codeClient}`, `${c.firstName} ${c.lastName}`])
        );

        this.packageList.set((packages ?? []).map(cargoPackage => ({
          ...cargoPackage,
          clientName: names.get(cargoPackage.codeClient) ?? cargoPackage.codeClient,
        })));
        this.loading.set(false);
      },
      error: error => {
        this.loading.set(false);
        this.loadFailed.set(true);
        this.errorServ.displayError(error);
      }
    });
  }

  onSearch(event: Event): void {
    this.searchText.set((event.target as HTMLInputElement).value);
  }

  payPackage(packageCode: string): void {
    this.router.navigate(['/payments/new'], { queryParams: { package: packageCode } });
  }

  getOnePackage(id: string): void {
    this.router.navigate(['/packages/edit', id]);
  }
}
