import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map, tap } from 'rxjs';

interface MenuItem {
  label: string;
  link: string;
  icon: string; // a name from https://icons.getbootstrap.com, with "bi-" in front
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

@Component({
  selector: 'app-menu',
  imports: [RouterLink],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class MenuComponent {

  private router = inject(Router);

  // Add new menu items here
  sections: MenuSection[] = [
    {
      title: 'Clients',
      items: [
        { label: 'All clients', link: '/clients', icon: 'bi-people' },
        { label: 'New client', link: '/clients/new', icon: 'bi-person-plus' },
      ],
    },
    {
      title: 'Providers',
      items: [
        { label: 'All providers', link: '/providers', icon: 'bi-shop' },
        { label: 'New provider', link: '/providers/new', icon: 'bi-plus-circle' },
      ],
    },
    {
      title: 'Accounts',
      items: [
        { label: 'All accounts', link: '/accounts', icon: 'bi-wallet2' },
        { label: 'New account', link: '/accounts/new', icon: 'bi-plus-circle' },
      ],
    },
    {
      title: 'Travels',
      items: [
        { label: 'All travels', link: '/travels', icon: 'bi-airplane' },
        { label: 'New travel', link: '/travels/new', icon: 'bi-plus-circle' },
      ],
    },
    {
      title: 'Packages',
      items: [
        { label: 'All packages', link: '/packages', icon: 'bi-box2' },
        { label: 'New package', link: '/packages/new', icon: 'bi-plus-circle' },
      ],
    },
    {
      title: 'Payments',
      items: [
        { label: 'All payments', link: '/payments', icon: 'bi-cash-coin' },
        { label: 'New payment', link: '/payments/new', icon: 'bi-plus-circle' },
      ],
    },
  ];

  // Only used on small screens, where the menu slides in
  open = signal(false);

  private currentUrl = toSignal(
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      tap(() => this.close()),
      map(event => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url }
  );

  // The most precise link wins: /clients/new selects "New client",
  // and /clients/edit/5 selects "All clients".
  activeLink = computed(() => {
    const url = this.currentUrl().split(/[?#]/)[0];
    return this.sections
      .flatMap(section => section.items)
      .map(item => item.link)
      .filter(link => url === link || url.startsWith(link + '/'))
      .sort((a, b) => b.length - a.length)[0];
  });

  toggle(): void {
    this.open.update(open => !open);
  }

  close(): void {
    this.open.set(false);
  }
}
