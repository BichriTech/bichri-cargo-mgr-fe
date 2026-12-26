import { afterNextRender, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef } from 'ag-grid-community';
import { catchError, forkJoin, of } from 'rxjs';
import Swal from 'sweetalert2';
import { Client } from '../../../classes/client';
import { Payment, PAYMENT_METHODS } from '../../../classes/payment';
import { ClientService } from '../../../services/client.service';
import { ErrorService } from '../../../services/error.service';
import { PaymentService } from '../../../services/payment.service';
import { gridTheme } from '../../../shared/grid-theme';
import { formatMoney } from '../../../shared/money';
import { formatDate } from '../../../shared/travel-format';
import { ActionCellRenderPaymentComponent } from '../action-cell-render-payment/action-cell-render-payment.component';

// One line of the table: the payment, ready to read
interface PaymentRow extends Payment {
  clientName: string;
  methodLabel: string;
}

@Component({
  selector: 'app-payment-list',
  imports: [AgGridAngular, RouterLink],
  templateUrl: './payment-list.component.html',
  styleUrl: './payment-list.component.css',
})
export class PaymentListComponent {

  private paymentServ = inject(PaymentService);
  private clientServ = inject(ClientService);
  private errorServ = inject(ErrorService);

  // True while a payment is being canceled, to never send it twice
  private canceling = false;

  paymentList = signal<PaymentRow[]>([]);
  loading = signal(true);
  loadFailed = signal(false);
  searchText = signal('');
  inBrowser = signal(false);

  theme = gridTheme;

  colDefs: ColDef<PaymentRow>[] = [
    { field: 'invoiceNumber', headerName: 'Invoice', minWidth: 160 },
    {
      field: 'invoiceDate',
      headerName: 'Date',
      minWidth: 150,
      sort: 'desc',
      // Sorts by the real date, but shows and searches "May 29, 2026"
      valueFormatter: params => formatDate(params.value),
      filterValueGetter: params => formatDate(params.data?.invoiceDate ?? ''),
    },
    { field: 'clientName', headerName: 'Client', flex: 2, minWidth: 170 },
    { field: 'packageCode', headerName: 'Package', minWidth: 155 },
    {
      field: 'totalAmount',
      headerName: 'Amount',
      minWidth: 130,
      filter: 'agNumberColumnFilter',
      valueFormatter: params => formatMoney(params.value),
    },
    { field: 'methodLabel', headerName: 'Method', minWidth: 125 },
    {
      colId: 'actions',
      headerName: 'Actions',
      cellRenderer: ActionCellRenderPaymentComponent,
      sortable: false,
      filter: false,
      resizable: false,
      flex: 0,
      width: 115,
      minWidth: 115,
      // On wide screens, keep the button visible while the table scrolls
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
    noRowsToShow: 'No payments yet.',
    noMatchingRows: 'No payments match your search.',
  };

  gridContext = {
    componentParent: this
  };

  constructor() {
    // The app uses server rendering. The grid and the API calls
    // must wait until the page is in the browser.
    afterNextRender(() => {
      this.inBrowser.set(true);
      this.displayPayments();
    });
  }

  displayPayments(): void {
    this.loading.set(true);
    this.loadFailed.set(false);

    forkJoin({
      payments: this.paymentServ.getAllPayments(),
      // Without the client service, the list still shows the client codes
      clients: this.clientServ.getAllClients().pipe(catchError(() => of<Client[]>([])))
    }).subscribe({
      next: ({ payments, clients }) => {
        const names = new Map(
          (clients ?? []).map(c => [`${c.codeClient}`, `${c.firstName} ${c.lastName}`])
        );

        this.paymentList.set((payments ?? []).map(payment => ({
          ...payment,
          // The backend sends a date and a time: keep only the date
          invoiceDate: payment.invoiceDate?.slice(0, 10) ?? '',
          clientName: names.get(payment.codeClient) ?? payment.codeClient,
          methodLabel: PAYMENT_METHODS.find(m => m.value === payment.paymentMethod)?.label
            ?? payment.paymentMethod,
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

  cancelingPayment(payment: PaymentRow): void {
    const amount = formatMoney(payment.totalAmount);

    Swal.fire({
      title: `Cancel payment ${payment.invoiceNumber}?`,
      text: `${amount} from ${payment.clientName}. The amount is taken back from the provider's account, `
        + `package ${payment.packageCode} becomes unpaid, and the payment is deleted.`,
      icon: 'warning',
      showCancelButton: true,
      focusCancel: true,
      confirmButtonColor: '#c0203a',
      cancelButtonColor: '#6b6280',
      confirmButtonText: 'Cancel payment',
      cancelButtonText: 'Keep payment'
    }).then(result => {
      if (!result.isConfirmed || this.canceling) {
        return;
      }
      this.canceling = true;

      this.paymentServ.cancelPayment(payment.invoiceNumber).subscribe({
        next: () => {
          this.canceling = false;
          this.displayPayments();
          Swal.fire({
            title: 'Payment canceled',
            icon: 'success',
            confirmButtonColor: '#7c3aed'
          });
        },
        error: error => {
          this.canceling = false;
          this.errorServ.displayError(error);
        }
      });
    });
  }
}
