import { Component, computed, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Client } from '../../../classes/client';

const MAX_RESULTS = 6;

// "Médina" and "medina" become the same text
function simplify(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

@Component({
  selector: 'app-client-picker',
  imports: [RouterLink],
  templateUrl: './client-picker.component.html',
  styleUrl: './client-picker.component.css',
})
export class ClientPickerComponent {

  clients = input.required<Client[]>();
  selected = input<Client | null>(null);
  invalid = input(false);
  selectedChange = output<Client | null>();

  private searchInput = viewChild<ElementRef<HTMLInputElement>>('search');

  searchText = signal('');

  // Every word must be somewhere in the name, phone, email or code
  private matches = computed(() => {
    const words = simplify(this.searchText()).split(/\s+/).filter(Boolean);
    if (!words.length) {
      return [];
    }
    return this.clients().filter(client => {
      const text = simplify(
        `${client.firstName} ${client.lastName} ${client.phone} ${client.email} ${client.codeClient}`
      );
      return words.every(word => text.includes(word));
    });
  });

  results = computed(() => this.matches().slice(0, MAX_RESULTS));
  hiddenCount = computed(() => this.matches().length - this.results().length);

  onSearch(event: Event): void {
    this.searchText.set((event.target as HTMLInputElement).value);
  }

  // Enter chooses the client when only one is left, and never submits the form
  onEnter(event: Event): void {
    event.preventDefault();
    if (this.matches().length === 1) {
      this.choose(this.matches()[0]);
    }
  }

  choose(client: Client): void {
    this.searchText.set('');
    this.selectedChange.emit(client);
  }

  change(): void {
    this.selectedChange.emit(null);
    // Wait for the search box to be back on the page
    setTimeout(() => this.searchInput()?.nativeElement.focus());
  }
}
