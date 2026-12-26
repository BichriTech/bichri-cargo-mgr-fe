import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'clients', pathMatch: 'full' },
  {
    path: 'clients',
    loadComponent: () => import('./components/client-micro/clients-list/clients-list.component')
      .then(m => m.ClientsListComponent)
  },
  {
    path: 'clients/new',
    loadComponent: () => import('./components/client-micro/save-clients/save-clients.component')
      .then(m => m.SaveClientsComponent)
  },
  {
    path: 'clients/edit/:id',
    loadComponent: () => import('./components/client-micro/clients-update/clients-update.component')
      .then(m => m.ClientsUpdateComponent)
  },
  {
    path: 'providers',
    loadComponent: () => import('./components/provider-micro/providers-list/providers-list.component')
      .then(m => m.ProvidersListComponent)
  },
  {
    path: 'providers/new',
    loadComponent: () => import('./components/provider-micro/save-providers/save-providers.component')
      .then(m => m.SaveProvidersComponent)
  },
  {
    path: 'providers/edit/:id',
    loadComponent: () => import('./components/provider-micro/providers-update/providers-update.component')
      .then(m => m.ProvidersUpdateComponent)
  },
  {
    path: 'accounts',
    loadComponent: () => import('./components/account-micro/account-list/account-list.component')
      .then(m => m.AccountListComponent)
  },
  {
    path: 'accounts/new',
    loadComponent: () => import('./components/account-micro/save-account/save-account.component')
      .then(m => m.SaveAccountComponent)
  },
  {
    path: 'accounts/edit/:id',
    loadComponent: () => import('./components/account-micro/accounts-update/accounts-update.component')
      .then(m => m.AccountsUpdateComponent)
  },
  {
    path: 'travels',
    loadComponent: () => import('./components/travel-micro/travel-list/travel-list.component')
      .then(m => m.TravelListComponent)
  },
  {
    path: 'travels/new',
    loadComponent: () => import('./components/travel-micro/save-travel/save-travel.component')
      .then(m => m.SaveTravelComponent)
  },
  {
    path: 'travels/edit/:id',
    loadComponent: () => import('./components/travel-micro/travel-update/travel-update.component')
      .then(m => m.TravelUpdateComponent)
  },
  {
    path: 'packages',
    loadComponent: () => import('./components/package-micro/package-list/package-list.component')
      .then(m => m.PackageListComponent)
  },
  {
    path: 'packages/new',
    loadComponent: () => import('./components/package-micro/save-package/save-package.component')
      .then(m => m.SavePackageComponent)
  },
  {
    // The same form, filled in with the package
    path: 'packages/edit/:id',
    loadComponent: () => import('./components/package-micro/save-package/save-package.component')
      .then(m => m.SavePackageComponent)
  },
  {
    path: 'payments',
    loadComponent: () => import('./components/payment-micro/payment-list/payment-list.component')
      .then(m => m.PaymentListComponent)
  },
  {
    path: 'payments/new',
    loadComponent: () => import('./components/payment-micro/save-payment/save-payment.component')
      .then(m => m.SavePaymentComponent)
  }
];
