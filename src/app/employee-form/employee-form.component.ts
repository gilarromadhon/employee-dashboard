import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EmployeeService } from '../services/employee.service';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './employee-form.component.html',
  styleUrl: './employee-form.component.css'
})
export class EmployeeFormComponent {
  statusOptions = ['Active', 'Inactive', 'On Leave', 'Probation'];
  groupOptions = ['Finance', 'Human Resources', 'IT', 'Marketing', 'Operations', 'Sales', 'Legal', 'Procurement'];

  form = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    birthDate: ['', Validators.required],
    basicSalary: [null as number | null, [Validators.required, Validators.min(0)]],
    status: ['Active', Validators.required],
    group: ['', Validators.required],
    description: ['', Validators.required]
  });

  submitted = false;

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private router: Router
  ) {}

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    const created = this.employeeService.add({
      username: value.username!,
      firstName: value.firstName!,
      lastName: value.lastName!,
      email: value.email!,
      birthDate: new Date(value.birthDate!),
      basicSalary: Number(value.basicSalary),
      status: value.status!,
      group: value.group!,
      description: new Date(value.description!)
    });

    this.router.navigate(['/employees', created.id]);
  }

  onCancel(): void {
    this.router.navigate(['/employees']);
  }
}
