import { afterNextRender, Component, signal } from '@angular/core';
import { Client } from '../../../classes/client';
import { ClientService } from '../../../services/client.service';
import { ErrorService } from '../../../services/error.service';
import { Router, RouterLink } from '@angular/router';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef } from 'ag-grid-community';
import Swal from 'sweetalert2';
import { ActionCellRenderClientComponentComponent } from '../action-cell-render-client-component/action-cell-render-client-component.component';
import { gridTheme } from '../../../shared/grid-theme';

@Component({
  selector: 'app-clients-list',
  imports: [AgGridAngular, RouterLink],
  templateUrl: './clients-list.component.html',
  styleUrl: './clients-list.component.css',
})
export class ClientsListComponent {

  clientList = signal<Client[]>([]);
  loading = signal(true);
  loadFailed = signal(false);
  searchText = signal('');
  inBrowser = signal(false);

  theme = gridTheme;

  colDefs: ColDef[] = [
    { field: 'id', headerName: 'Id', flex: 0, width: 100, minWidth: 90 },
    { field: 'firstName', headerName: 'First name' },
    { field: 'lastName', headerName: 'Last name' },
    { field: 'phone', headerName: 'Phone' },
    { field: 'email', headerName: 'Email', flex: 2, minWidth: 220 },
    {
      colId: 'actions',
      headerName: 'Actions',
      cellRenderer: ActionCellRenderClientComponentComponent,
      sortable: false,
      filter: false,
      resizable: false,
      flex: 0,
      width: 232,
      minWidth: 232,
    },
  ];

  defaultColDef: ColDef = {
    flex: 1,
    minWidth: 150,
    filter: 'agTextColumnFilter',
  };

  pageSizeSelector: number[] | boolean = [10, 25, 50];

  localeText = {
    noRowsToShow: 'No clients yet.',
    noMatchingRows: 'No clients match your search.',
  };

  gridContext = {
    componentParent: this
  };

  constructor(private clientServ: ClientService, private errorServ: ErrorService,
    private router: Router) {

    // The app uses server rendering. The grid and the API call
    // must wait until the page is in the browser.
    afterNextRender(() => {
      this.inBrowser.set(true);
      this.displayClients();
    });
  }

  displayClients(): void {
    this.loading.set(true);
    this.loadFailed.set(false);

    this.clientServ.getAllClients().subscribe({
      next: data => {
        this.clientList.set(data ?? []);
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

  deletingClient(client: Client): void {
    Swal.fire({
      title: `Delete ${client.firstName} ${client.lastName}?`,
      text: 'This cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      focusCancel: true,
      confirmButtonColor: '#c0203a',
      cancelButtonColor: '#6b6280',
      confirmButtonText: 'Delete client',
      cancelButtonText: 'Cancel'
    }).then(result => {
      if (result.isConfirmed) {
        this.clientServ.deleteClient(client.id).subscribe({
          next: () => {
            this.displayClients();
            Swal.fire({
              title: 'Client deleted',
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

  newPackage(clientId: number): void {
    this.router.navigate(['/packages/new'], { queryParams: { client: clientId } });
  }

  getOneClient(id: number): void {
    this.router.navigate(['/clients/edit', id]);
  }
}
