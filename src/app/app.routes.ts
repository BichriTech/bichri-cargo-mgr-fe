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
    path: 'travels',
    loadComponent: () => import('./components/travel-micro/travel-list/travel-list.component')
      .then(m => m.TravelListComponent)
  },
  {
    path: 'travels/new',
    loadComponent: () => import('./components/travel-micro/save-travel/save-travel.component')
      .then(m => m.SaveTravelComponent)
  }
];
