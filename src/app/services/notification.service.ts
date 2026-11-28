import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastType = 'success' | 'warning' | 'danger' | 'info';

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private nextId = 1;
  private readonly toastsSubject = new BehaviorSubject<Toast[]>([]);
  readonly toasts$ = this.toastsSubject.asObservable();

  private show(type: ToastType, message: string, durationMs = 3500): void {
    const toast: Toast = { id: this.nextId++, type, message };
    this.toastsSubject.next([...this.toastsSubject.value, toast]);

    setTimeout(() => this.dismiss(toast.id), durationMs);
  }

  /** Green toast: creation success or other positive confirmations. */
  success(message: string): void {
    this.show('success', message);
  }

  /** Yellow toast: used for edit/update actions. */
  warning(message: string): void {
    this.show('warning', message);
  }

  /** Red toast: used for delete actions. */
  danger(message: string): void {
    this.show('danger', message);
  }

  info(message: string): void {
    this.show('info', message);
  }

  dismiss(id: number): void {
    this.toastsSubject.next(this.toastsSubject.value.filter((t) => t.id !== id));
  }
}
