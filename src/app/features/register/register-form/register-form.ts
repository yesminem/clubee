import { Component, OnInit, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EventService } from '../../../core/services/event';
import { RegistrationService } from '../../../core/services/registration';
import { ClubEvent } from '../../../models/event';

@Component({
  selector: 'app-register-form',
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  templateUrl: './register-form.html',
})
export class RegisterForm implements OnInit {
  id = input.required<string>(); // from /register/:id

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private eventService = inject(EventService);
  protected registrations = inject(RegistrationService);

  protected event = signal<ClubEvent | null>(null);
  protected loading = signal(true);
  protected submitting = signal(false);
  protected success = signal(false);
  protected serverError = signal(false);

  protected levels = ['1ère année', '2ème année', '3ème année', '4ème année', '5ème année'];

  // Reactive form: the model and its validators are declared in TypeScript
  protected form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    // Tunisian mobile number: 8 digits starting with 2, 4, 5 or 9
    phone: ['', [Validators.required, Validators.pattern(/^[2459]\d{7}$/)]],
    level: ['', Validators.required],
    accept: [false, Validators.requiredTrue],
  });

  ngOnInit(): void {
    this.eventService.getById(this.id()).subscribe({
      next: (e) => {
        this.event.set(e);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  // true when the field was touched and is invalid -> show its error message
  showError(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.touched && control.invalid;
  }

  submit(): void {
    const event = this.event();
    if (this.form.invalid || !event) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.serverError.set(false);
    const { accept, ...data } = this.form.getRawValue();
    this.registrations.register({ ...data, eventId: event.id }, event).subscribe({
      next: () => {
        this.success.set(true);
        setTimeout(() => this.router.navigate(['/my-registrations']), 1500);
      },
      error: () => {
        this.serverError.set(true);
        this.submitting.set(false);
      },
    });
  }
}
