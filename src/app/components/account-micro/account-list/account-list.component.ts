import { afterNextRender, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef } from 'ag-grid-community';
import { catchError, forkJoin, of } from 'rxjs';
import { Account } from '../../../classes/account';
import { Provider } from '../../../classes/provider';
import { AccountService } from '../../../services/account.service';
import { ErrorService } from '../../../services/error.service';
import { ProviderService } from '../../../services/provider.service';
import { gridTheme } from '../../../shared/grid-theme';
import { ActionCellRenderAccountComponent } from '../action-cell-render-account/action-cell-render-account.component';

// One line of the table: the account with its provider's details
interface AccountRow extends Account {
  providerName: string;
  providerPhone: string;
}

@Component({
  selector: 'app-account-list',
  imports: [AgGridAngular, RouterLink],
  templateUrl: './account-list.component.html',
  styleUrl: './account-list.component.css',
})
export class AccountListComponent {

  private accountServ = inject(AccountService);
  private providerServ = inject(ProviderService);
  private errorServ = inject(ErrorService);
  private router = inject(Router);

  accountList = signal<AccountRow[]>([]);
  loading = signal(true);
  loadFailed = signal(false);
  searchText = signal('');
  inBrowser = signal(false);

  theme = gridTheme;

  private money = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  });

  colDefs: ColDef<AccountRow>[] = [
    { field: 'id', headerName: 'Id', flex: 0, width: 90, minWidth: 90 },
    { field: 'accountNumber', headerName: 'Account number', minWidth: 190 },
    { field: 'providerName', headerName: 'Provider', flex: 2, minWidth: 220 },
    { field: 'providerPhone', headerName: 'Phone', minWidth: 150 },
    {
      field: 'balance',
      headerName: 'Balance',
      type: 'rightAligned',
      filter: 'agNumberColumnFilter',
      valueFormatter: params => this.money.format(params.value ?? 0),
    },
    {
      colId: 'actions',
      headerName: 'Actions',
      cellRenderer: ActionCellRenderAccountComponent,
      sortable: false,
      filter: false,
      resizable: false,
      flex: 0,
      width: 110,
      minWidth: 110,
    },
  ];

  defaultColDef: ColDef = {
    flex: 1,
    minWidth: 150,
    filter: 'agTextColumnFilter',
  };

  pageSizeSelector: number[] | boolean = [10, 25, 50];

  localeText = {
    noRowsToShow: 'No accounts yet.',
    noMatchingRows: 'No accounts match your search.',
  };

  gridContext = {
    componentParent: this
  };

  constructor() {
    // The app uses server rendering. The grid and the API calls
    // must wait until the page is in the browser.
    afterNextRender(() => {
      this.inBrowser.set(true);
      this.displayAccounts();
    });
  }

  displayAccounts(): void {
    this.loading.set(true);
    this.loadFailed.set(false);

    forkJoin({
      accounts: this.accountServ.getAllAccounts(),
      // Without the provider service, the list still shows the provider codes
      providers: this.providerServ.getAllProviders().pipe(catchError(() => of<Provider[]>([])))
    }).subscribe({
      next: ({ accounts, providers }) => {
        const byCode = new Map((providers ?? []).map(p => [p.codeProvider, p]));

        this.accountList.set((accounts ?? []).map(account => {
          const provider = byCode.get(account.codeProvider);
          return {
            ...account,
            providerName: provider
              ? `${provider.firstName} ${provider.lastName}`
              : `${account.codeProvider}`,
            providerPhone: `${provider?.phone ?? ''}`,
          };
        }));
        this.loading.set(false);
      },
      error: error => {
        this.loading.set(false);
        this.loadFailed.set(true);
        this.errorServ.displayError(error);
      }
    });
  }

  getOneAccount(id: number): void {
    this.router.navigate(['/accounts/edit', id]);
  }

  onSearch(event: Event): void {
    this.searchText.set((event.target as HTMLInputElement).value);
  }
}
