import { TRAVEL_PLACES } from '../classes/travel';

// "SENEGAL" becomes "Senegal"
export function placeLabel(place: string): string {
  return TRAVEL_PLACES.find(p => p.value === place?.toUpperCase())?.label ?? place ?? '';
}

// "2026-05-29" becomes "May 29, 2026"
export function formatDate(date: string): string {
  if (!date) {
    return '';
  }
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day)
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
