import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Employee } from '../models/employee.model';
import { EmployeeService } from '../services/employee.service';
import { NotificationService } from '../services/notification.service';
import { RupiahPipe } from '../shared/pipes/rupiah.pipe';

@Component({
  selector: 'app-employee-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, RupiahPipe],
  templateUrl: './employee-detail.component.html',
  styleUrl: './employee-detail.component.css'
})
export class EmployeeDetailComponent implements OnInit {
  employee: Employee | undefined;
  notFound = false;
  showDeleteConfirm = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private employeeService: EmployeeService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? Number(idParam) : NaN;

    this.employee = this.employeeService.getById(id);
    this.notFound = !this.employee;
  }

  goBack(): void {
    this.router.navigate(['/employees']);
  }

  requestDelete(): void {
    this.showDeleteConfirm = true;
  }

  cancelDelete(): void {
    this.showDeleteConfirm = false;
  }

  confirmDelete(): void {
    if (!this.employee) {
      return;
    }

    const fullName = `${this.employee.firstName} ${this.employee.lastName}`;
    this.employeeService.delete(this.employee.id);
    this.notificationService.danger(`Employee "${fullName}" was successfully deleted.`);
    this.router.navigate(['/employees']);
  }
}
