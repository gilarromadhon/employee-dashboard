import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Employee } from '../models/employee.model';
import { NotificationService } from '../services/notification.service';
import { EmployeeService } from '../services/employee.service';

/** Formats a Date as 'yyyy-MM-dd' for an <input type="date">. */
function toDateInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Formats a Date as 'yyyy-MM-ddTHH:mm' for an <input type="datetime-local">. */
function toDateTimeInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${toDateInputValue(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Rejects a birth date that is later than today (no future birth dates allowed). */
function birthDateNotInFutureValidator(control: AbstractControl): ValidationErrors | null {
  if (!control.value) {
    return null;
  }

  const inputDate = new Date(control.value);
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  return inputDate.getTime() > endOfToday.getTime() ? { futureDate: true } : null;
}

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './employee-form.component.html',
  styleUrl: './employee-form.component.css'
})
export class EmployeeFormComponent implements OnInit {
  statusOptions = ['Active', 'Inactive', 'On Leave', 'Probation'];
  groupOptions = [
    'Finance',
    'Human Resources',
    'IT',
    'Marketing',
    'Operations',
    'Sales',
    'Legal',
    'Procurement',
    'Product',
    'Customer Support'
  ];

  isEditMode = false;
  employeeId: number | null = null;

  /** Today's date as 'yyyy-MM-dd', used as the <input type="date"> max attribute. */
  todayDateValue = toDateInputValue(new Date());

  form = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    birthDate: ['', [Validators.required, birthDateNotInFutureValidator]],
    basicSalary: [null as number | null, [Validators.required, Validators.min(0)]],
    status: ['Active', Validators.required],
    group: ['', Validators.required],
    description: ['', Validators.required]
  });

  submitted = false;
  notFound = false;

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private notificationService: NotificationService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');

    if (idParam) {
      this.isEditMode = true;
      this.employeeId = Number(idParam);
      this.loadEmployee(this.employeeId);
    }
  }

  get f() {
    return this.form.controls;
  }

  private loadEmployee(id: number): void {
    const employee = this.employeeService.getById(id);

    if (!employee) {
      this.notFound = true;
      return;
    }

    this.form.patchValue({
      username: employee.username,
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      birthDate: toDateInputValue(employee.birthDate),
      basicSalary: employee.basicSalary,
      status: employee.status,
      group: employee.group,
      description: toDateTimeInputValue(employee.description)
    });
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    const payload: Omit<Employee, 'id'> = {
      username: value.username!,
      firstName: value.firstName!,
      lastName: value.lastName!,
      email: value.email!,
      birthDate: new Date(value.birthDate!),
      basicSalary: Number(value.basicSalary),
      status: value.status!,
      group: value.group!,
      description: new Date(value.description!)
    };

    if (this.isEditMode && this.employeeId !== null) {
      const updated = this.employeeService.update(this.employeeId, payload);
      this.notificationService.warning(
        `Data employee "${updated?.firstName} ${updated?.lastName}" berhasil diupdate.`
      );
      this.router.navigate(['/employees', this.employeeId]);
    } else {
      const created = this.employeeService.add(payload);
      this.notificationService.success(
        `Employee "${created.firstName} ${created.lastName}" berhasil ditambahkan.`
      );
      this.router.navigate(['/employees', created.id]);
    }
  }

  onCancel(): void {
    if (this.isEditMode && this.employeeId !== null) {
      this.router.navigate(['/employees', this.employeeId]);
    } else {
      this.router.navigate(['/employees']);
    }
  }
}
