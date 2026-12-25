import { afterNextRender, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef, GetRowIdParams, RowClassRules } from 'ag-grid-community';
import { ToastrService } from 'ngx-toastr';
import { catchError, forkJoin, of } from 'rxjs';
import Swal from 'sweetalert2';
import { Provider } from '../../../classes/provider';
import { Travel, TRAVEL_PLACES } from '../../../classes/travel';
import { ErrorService } from '../../../services/error.service';
import { ProviderService } from '../../../services/provider.service';
import { TravelService } from '../../../services/travel.service';
import { gridTheme } from '../../../shared/grid-theme';
import { ActionCellRenderTravelComponent } from '../action-cell-render-travel/action-cell-render-travel.component';

// One line of the table: the travel, ready to read
interface TravelRow extends Travel {
  providerName: string;
  route: string;
}

function placeLabel(place: string): string {
  return TRAVEL_PLACES.find(p => p.value === place?.toUpperCase())?.label ?? place ?? '';
}

// "2026-05-29" becomes "May 29, 2026"
function formatDate(date: string): string {
  if (!date) {
    return '';
  }
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day)
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// "OPENED" becomes "Opened"
function formatStatus(status: string): string {
  const text = (status ?? '').replace(/_/g, ' ').toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

@Component({
  selector: 'app-travel-list',
  imports: [AgGridAngular, RouterLink],
  templateUrl: './travel-list.component.html',
  styleUrl: './travel-list.component.css',
})
export class TravelListComponent {

  private travelServ = inject(TravelService);
  private providerServ = inject(ProviderService);
  private toasterServ = inject(ToastrService);
  private errorServ = inject(ErrorService);

  // The travels whose status is being changed right now
  private changing = new Set<number>();

  travelList = signal<TravelRow[]>([]);
  loading = signal(true);
  loadFailed = signal(false);
  searchText = signal('');
  inBrowser = signal(false);

  theme = gridTheme;

  // Dates sort by their real value, but show, filter and search as "May 29, 2026"
  private dateColumn: ColDef<TravelRow> = {
    minWidth: 135,
    valueFormatter: params => formatDate(params.value),
    filterValueGetter: params => formatDate(params.data?.[params.colDef.field as keyof TravelRow] as string),
  };

  colDefs: ColDef<TravelRow>[] = [
    { field: 'travelCode', headerName: 'Travel code', minWidth: 150 },
    { field: 'providerName', headerName: 'Provider', flex: 2, minWidth: 160 },
    { field: 'route', headerName: 'Route', minWidth: 150 },
    { ...this.dateColumn, field: 'departureDate', headerName: 'Departure', minWidth: 160, sort: 'desc' },
    { ...this.dateColumn, field: 'arrivalDate', headerName: 'Arrival' },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 110,
      valueFormatter: params => formatStatus(params.value),
      filterValueGetter: params => formatStatus(params.data?.status ?? ''),
    },
    {
      colId: 'actions',
      // With the status as its value, the buttons update when the status changes
      field: 'status',
      getQuickFilterText: () => '',
      headerName: 'Actions',
      cellRenderer: ActionCellRenderTravelComponent,
      sortable: false,
      filter: false,
      resizable: false,
      flex: 0,
      width: 188,
      minWidth: 188,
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
    noRowsToShow: 'No travels yet.',
    noMatchingRows: 'No travels match your search.',
  };

  gridContext = {
    componentParent: this
  };

  // The color of closed travels is in styles.css (--closed-color, --closed-bg)
  rowClassRules: RowClassRules<TravelRow> = {
    'row-closed': params => params.data?.status === 'CLOSED',
  };

  // Lets the grid update a line without rebuilding the whole table
  getRowId = (params: GetRowIdParams<TravelRow>) => `${params.data.id}`;

  constructor() {
    // The app uses server rendering. The grid and the API calls
    // must wait until the page is in the browser.
    afterNextRender(() => {
      this.inBrowser.set(true);
      this.displayTravels();
    });
  }

  displayTravels(): void {
    this.loading.set(true);
    this.loadFailed.set(false);

    forkJoin({
      travels: this.travelServ.getAllTravels(),
      // Without the provider service, the list still shows the provider codes
      providers: this.providerServ.getAllProviders().pipe(catchError(() => of<Provider[]>([])))
    }).subscribe({
      next: ({ travels, providers }) => {
        const names = new Map(
          (providers ?? []).map(p => [`${p.codeProvider}`, `${p.firstName} ${p.lastName}`])
        );

        this.travelList.set((travels ?? []).map(travel => ({
          ...travel,
          providerName: names.get(travel.codeProvider) ?? travel.codeProvider,
          route: `${placeLabel(travel.origin)} to ${placeLabel(travel.destination)}`,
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

  // Closes an open travel, or opens a closed one, after a confirmation
  changingStatus(travel: TravelRow): void {
    const closing = travel.status === 'OPENED';

    Swal.fire({
      title: `${closing ? 'Close' : 'Open'} ${travel.travelCode}?`,
      text: `${travel.route}, leaving ${formatDate(travel.departureDate)}, with ${travel.providerName}.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: closing ? '#9a4b00' : '#7c3aed',
      cancelButtonColor: '#6b6280',
      confirmButtonText: closing ? 'Close travel' : 'Open travel',
      cancelButtonText: 'Cancel'
    }).then(result => {
      if (result.isConfirmed) {
        this.saveStatus(travel, closing);
      }
    });
  }

  private saveStatus(travel: TravelRow, closing: boolean): void {
    // Ignore a second request while the first one is running
    if (this.changing.has(travel.id)) {
      return;
    }
    this.changing.add(travel.id);

    const request = closing
      ? this.travelServ.closeTravel(travel.id)
      : this.travelServ.openTravel(travel.id);

    request.subscribe({
      next: () => {
        this.changing.delete(travel.id);
        this.toasterServ.success(
          `Travel ${travel.travelCode} is now ${closing ? 'closed' : 'open'}.`, 'Travel status'
        );
        this.displayTravels();
      },
      error: error => {
        this.changing.delete(travel.id);
        this.errorServ.displayError(error);
      }
    });
  }

  deletingTravel(travel: TravelRow): void {
    Swal.fire({
      title: `Delete ${travel.travelCode}?`,
      text: `${travel.route}, leaving ${formatDate(travel.departureDate)}, with ${travel.providerName}.`,
      icon: 'warning',
      showCancelButton: true,
      focusCancel: true,
      confirmButtonColor: '#c0203a',
      cancelButtonColor: '#6b6280',
      confirmButtonText: 'Delete travel',
      cancelButtonText: 'Cancel'
    }).then(result => {
      if (result.isConfirmed) {
        this.travelServ.deleteTravel(travel.id).subscribe({
          next: () => {
            this.displayTravels();
            Swal.fire({
              title: 'Travel deleted',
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
}
