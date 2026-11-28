import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Employee } from '../models/employee.model';
import { EmployeeService } from '../services/employee.service';
import { NotificationService } from '../services/notification.service';

type SortField = 'firstName' | 'email' | 'group' | 'basicSalary' | 'status' | 'description';
type SortDirection = 'asc' | 'desc';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.css'
})
export class EmployeeListComponent implements OnInit {
  employees: Employee[] = [];
  statusOptions: string[] = [];
  groupOptions: string[] = [];
  pageSizeOptions = [10, 25, 50, 100];
  stats = { total: 0, active: 0, totalDepartment: 0, avgTenureYears: 0 };

  // Filtering (supports several parameters at once: text + status + group)
  searchTerm = '';
  statusFilter = '';
  groupFilter = '';

  // Sorting
  sortField: SortField | null = null;
  sortDirection: SortDirection = 'asc';

  // Pagination
  pageSize = 10;
  currentPage = 1;

  // Delete confirmation state
  pendingDelete: Employee | null = null;

  constructor(
    private employeeService: EmployeeService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.refreshData();
  }

  private refreshData(): void {
    this.employees = this.employeeService.getAll();
    this.statusOptions = this.employeeService.getStatusOptions();
    this.groupOptions = this.employeeService.getGroupOptions();
    this.stats = this.employeeService.getStats();
  }

  get filteredEmployees(): Employee[] {
    let result = this.employeeService.search(this.searchTerm);

    if (this.statusFilter) {
      result = result.filter((e) => e.status === this.statusFilter);
    }

    if (this.groupFilter) {
      result = result.filter((e) => e.group === this.groupFilter);
    }

    if (this.sortField) {
      const field = this.sortField;
      const direction = this.sortDirection === 'asc' ? 1 : -1;

      result = [...result].sort((a, b) => {
        const valA = this.getSortValue(a, field);
        const valB = this.getSortValue(b, field);

        if (typeof valA === 'number' && typeof valB === 'number') {
          return (valA - valB) * direction;
        }
        return String(valA).localeCompare(String(valB)) * direction;
      });
    }

    return result;
  }

  private getSortValue(employee: Employee, field: SortField): string | number {
    switch (field) {
      case 'firstName':
        return `${employee.firstName} ${employee.lastName}`;
      case 'basicSalary':
        return employee.basicSalary;
      case 'description':
        return employee.description.getTime();
      default:
        return employee[field];
    }
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredEmployees.length / this.pageSize));
  }

  get pagedEmployees(): Employee[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredEmployees.slice(start, start + this.pageSize);
  }

  onFiltersChange(): void {
    this.currentPage = 1;
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
  }

  toggleSort(field: SortField): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.currentPage = 1;
  }

  sortIcon(field: SortField): string {
    if (this.sortField !== field) {
      return '↕';
    }
    return this.sortDirection === 'asc' ? '↑' : '↓';
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  statusClass(status: string): string {
    return status.toLowerCase().replace(/\s+/g, '-');
  }

  requestDelete(employee: Employee): void {
    this.pendingDelete = employee;
  }

  cancelDelete(): void {
    this.pendingDelete = null;
  }

  confirmDelete(): void {
    if (!this.pendingDelete) {
      return;
    }

    const fullName = `${this.pendingDelete.firstName} ${this.pendingDelete.lastName}`;
    this.employeeService.delete(this.pendingDelete.id);
    this.notificationService.danger(`Employee "${fullName}" berhasil dihapus.`);
    this.pendingDelete = null;
    this.refreshData();

    // Keep the current page in range in case the last item on the page was removed.
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }
  }
}
