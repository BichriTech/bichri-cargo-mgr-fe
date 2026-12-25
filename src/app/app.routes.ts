import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'clients', pathMatch: 'full' },
  {
    path: 'clients',
    loadComponent: () => import('./components/clients-list/clients-list.component')
      .then(m => m.ClientsListComponent)
  },
  {
    path: 'clients/new',
    loadComponent: () => import('./components/save-clients/save-clients.component')
      .then(m => m.SaveClientsComponent)
  },
  {
    path: 'clients/edit/:id',
    loadComponent: () => import('./components/clients-update/clients-update.component')
      .then(m => m.ClientsUpdateComponent)
  }
];
