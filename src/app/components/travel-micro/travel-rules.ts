import { AbstractControl, ValidationErrors } from '@angular/forms';

// Rules that compare two fields
export function travelRules(form: AbstractControl): ValidationErrors | null {
  const { departureDate, arrivalDate, origin, destination } = form.value;
  const errors: ValidationErrors = {};

  if (departureDate && arrivalDate && arrivalDate < departureDate) {
    errors['arrivalBeforeDeparture'] = true;
  }
  if (origin && origin === destination) {
    errors['samePlace'] = true;
  }
  return Object.keys(errors).length ? errors : null;
}
