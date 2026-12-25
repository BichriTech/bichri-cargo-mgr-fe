import { afterNextRender, Component, signal } from '@angular/core';
import { Provider } from '../../../classes/provider';
import { ProviderService } from '../../../services/provider.service';
import { ErrorService } from '../../../services/error.service';
import { Router, RouterLink } from '@angular/router';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef } from 'ag-grid-community';
import Swal from 'sweetalert2';
import { ActionCellRenderProviderComponent } from '../action-cell-render-provider/action-cell-render-provider.component';
import { gridTheme } from '../../../shared/grid-theme';

@Component({
  selector: 'app-providers-list',
  imports: [AgGridAngular, RouterLink],
  templateUrl: './providers-list.component.html',
  styleUrl: './providers-list.component.css',
})
export class ProvidersListComponent {

  providerList = signal<Provider[]>([]);
  loading = signal(true);
  loadFailed = signal(false);
  searchText = signal('');
  inBrowser = signal(false);

  theme = gridTheme;

  colDefs: ColDef[] = [
    { field: 'id', headerName: 'Id', flex: 0, width: 80, minWidth: 80 },
    { field: 'firstName', headerName: 'First name', minWidth: 145 },
    { field: 'lastName', headerName: 'Last name', minWidth: 145 },
    { field: 'phone', headerName: 'Phone', minWidth: 130 },
    { field: 'snAddress', headerName: 'Senegal address', minWidth: 190 },
    { field: 'usAddress', headerName: 'USA address', minWidth: 260 },
    { field: 'email', headerName: 'Email', minWidth: 250 },
    {
      colId: 'actions',
      headerName: 'Actions',
      cellRenderer: ActionCellRenderProviderComponent,
      sortable: false,
      filter: false,
      resizable: false,
      flex: 0,
      width: 170,
      minWidth: 170,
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
    noRowsToShow: 'No providers yet.',
    noMatchingRows: 'No providers match your search.',
  };

  gridContext = {
    componentParent: this
  };

  constructor(private providerServ: ProviderService, private errorServ: ErrorService,
    private router: Router) {

    // The app uses server rendering. The grid and the API call
    // must wait until the page is in the browser.
    afterNextRender(() => {
      this.inBrowser.set(true);
      this.displayProviders();
    });
  }

  displayProviders(): void {
    this.loading.set(true);
    this.loadFailed.set(false);

    this.providerServ.getAllProviders().subscribe({
      next: data => {
        this.providerList.set(data ?? []);
        this.loading.set(false);
      },
      error: errors => {
        this.loading.set(false);
        this.loadFailed.set(true);
        this.errorServ.displayError(errors);
      }
    });
  }

  onSearch(event: Event): void {
    this.searchText.set((event.target as HTMLInputElement).value);
  }

  deletingProvider(provider: Provider): void {
    Swal.fire({
      title: `Delete ${provider.firstName} ${provider.lastName}?`,
      text: 'This cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      focusCancel: true,
      confirmButtonColor: '#c0203a',
      cancelButtonColor: '#6b6280',
      confirmButtonText: 'Delete provider',
      cancelButtonText: 'Cancel'
    }).then(result => {
      if (result.isConfirmed) {
        this.providerServ.deleteProvider(provider.id).subscribe({
          next: () => {
            this.displayProviders();
            Swal.fire({
              title: 'Provider deleted',
              icon: 'success',
              confirmButtonColor: '#7c3aed'
            });
          },
          error: error => {
            this.errorServ.displayError(error);
          }
        });
      }
    });
  }

  getOneProvider(id: number): void {
    this.router.navigate(['/providers/edit', id]);
  }
}
