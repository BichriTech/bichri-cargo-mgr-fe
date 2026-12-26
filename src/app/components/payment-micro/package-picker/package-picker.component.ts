import { Component, computed, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CargoPackage } from '../../../classes/package';
import { formatMoney } from '../../../shared/money';

const MAX_RESULTS = 6;

// A package with the name of its client
export interface PayablePackage extends CargoPackage {
  clientName: string;
}

// "Médina" and "medina" become the same text
function simplify(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

@Component({
  selector: 'app-package-picker',
  imports: [RouterLink],
  templateUrl: './package-picker.component.html',
  styleUrl: './package-picker.component.css',
})
export class PackagePickerComponent {

  packages = input.required<PayablePackage[]>();
  selected = input<PayablePackage | null>(null);
  invalid = input(false);
  selectedChange = output<PayablePackage | null>();

  private searchInput = viewChild<ElementRef<HTMLInputElement>>('search');

  formatMoney = formatMoney;
  searchText = signal('');

  // Every word must be somewhere in the code, client name or description
  private matches = computed(() => {
    const words = simplify(this.searchText()).split(/\s+/).filter(Boolean);
    if (!words.length) {
      return [];
    }
    return this.packages().filter(cargoPackage => {
      const text = simplify(
        `${cargoPackage.packageCode} ${cargoPackage.clientName} ${cargoPackage.details ?? ''}`
      );
      return words.every(word => text.includes(word));
    });
  });

  results = computed(() => this.matches().slice(0, MAX_RESULTS));
  hiddenCount = computed(() => this.matches().length - this.results().length);

  onSearch(event: Event): void {
    this.searchText.set((event.target as HTMLInputElement).value);
  }

  // Enter chooses the package when only one is left, and never submits the form
  onEnter(event: Event): void {
    event.preventDefault();
    if (this.matches().length === 1) {
      this.choose(this.matches()[0]);
    }
  }

  choose(cargoPackage: PayablePackage): void {
    this.searchText.set('');
    this.selectedChange.emit(cargoPackage);
  }

  change(): void {
    this.selectedChange.emit(null);
    // Wait for the search box to be back on the page
    setTimeout(() => this.searchInput()?.nativeElement.focus());
  }
}
