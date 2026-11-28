import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { NotificationService, Toast } from '../../services/notification.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast-container.component.html',
  styleUrl: './toast-container.component.css'
})
export class ToastContainerComponent {
  toasts$ = this.notificationService.toasts$;

  constructor(private notificationService: NotificationService) {}

  dismiss(toast: Toast): void {
    this.notificationService.dismiss(toast.id);
  }
}
