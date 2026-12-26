import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    // The id is only known in the browser
    path: 'clients/edit/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'providers/edit/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'accounts/edit/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'travels/edit/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'packages/edit/:id',
    renderMode: RenderMode.Client
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
