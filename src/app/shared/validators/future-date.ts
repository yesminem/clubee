import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Custom validator: the date must be today or later. Returns { pastDate: true } when invalid
export function futureDate(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null; // "required" handles empty values
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(control.value) < today ? { pastDate: true } : null;
  };
}
