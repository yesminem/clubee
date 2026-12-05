import { Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Club } from '../../../models/club';
import { CATEGORIES, Category, ClubEvent } from '../../../models/event';
import { futureDate } from '../../../shared/validators/future-date';

// CHILD of Admin: receives the event to edit, emits the saved data
@Component({
  selector: 'app-event-form',
  imports: [ReactiveFormsModule],
  templateUrl: './event-form.html',
})
export class EventForm {
  // null = create a new event, an object = edit it
  event = input<ClubEvent | null>(null);
  clubs = input<Club[]>([]);
  saved = output<ClubEvent>();
  cancelled = output<void>();

  private fb = inject(FormBuilder);
  protected categories = CATEGORIES;

  protected form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    description: ['', [Validators.required, Validators.minLength(20)]],
    clubId: ['', Validators.required],
    category: ['' as Category | '', Validators.required],
    // futureDate(): our custom validator
    date: ['', [Validators.required, futureDate()]],
    location: ['', Validators.required],
    capacity: [30, [Validators.required, Validators.min(1)]],
  });

  constructor() {
    // effect(): runs again each time the event input changes -> fill or reset the form
    effect(() => {
      const e = this.event();
      if (e) this.form.reset(e);
      else this.form.reset();
    });
  }

  invalid(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    return c.touched && c.invalid;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const current = this.event();
    this.saved.emit({
      ...value,
      category: value.category as Category,
      id: current?.id ?? '',
      registered: current?.registered ?? 0,
      image: current?.image ?? `https://picsum.photos/seed/${encodeURIComponent(value.title)}/600/400`,
    });
  }
}
