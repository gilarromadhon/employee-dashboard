import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Employee } from '../models/employee.model';
import { EmployeeListStateService, SortField } from '../services/employee-list-state.service';
import { EmployeeService } from '../services/employee.service';
import { NotificationService } from '../services/notification.service';
import { RupiahPipe } from '../shared/pipes/rupiah.pipe';
import { SearchableSelectComponent } from '../shared/searchable-select/searchable-select.component';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RupiahPipe, SearchableSelectComponent],
  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.css'
})
export class EmployeeListComponent implements OnInit {
  employees: Employee[] = [];
  statusOptions: string[] = [];
  groupOptions: string[] = [];
  pageSizeOptions = [10, 25, 50, 100];
  stats = { total: 0, active: 0, totalDepartment: 0, avgTenureYears: 0 };

  // Delete confirmation state (local — no need to persist this across navigation)
  pendingDelete: Employee | null = null;

  constructor(
    private employeeService: EmployeeService,
    private notificationService: NotificationService,
    /**
     * Public and injected as a singleton: search term, filters, sort column,
     * page size, and current page all live here instead of on this
     * component, so they survive navigating to detail/edit/add and back.
     */
    public state: EmployeeListStateService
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
    let result = this.employeeService.search(this.state.searchTerm);

    if (this.state.statusFilter) {
      result = result.filter((e) => e.status === this.state.statusFilter);
    }

    if (this.state.groupFilter) {
      result = result.filter((e) => e.group === this.state.groupFilter);
    }

    if (this.state.sortField) {
      const field = this.state.sortField;
      const direction = this.state.sortDirection === 'asc' ? 1 : -1;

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
    return Math.max(1, Math.ceil(this.filteredEmployees.length / this.state.pageSize));
  }

  get pagedEmployees(): Employee[] {
    const start = (this.state.currentPage - 1) * this.state.pageSize;
    return this.filteredEmployees.slice(start, start + this.state.pageSize);
  }

  onFiltersChange(): void {
    this.state.currentPage = 1;
  }

  onPageSizeChange(): void {
    this.state.currentPage = 1;
  }

  toggleSort(field: SortField): void {
    if (this.state.sortField === field) {
      this.state.sortDirection = this.state.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.state.sortField = field;
      this.state.sortDirection = 'asc';
    }
    this.state.currentPage = 1;
  }

  sortIcon(field: SortField): string {
    if (this.state.sortField !== field) {
      return '↕';
    }
    return this.state.sortDirection === 'asc' ? '↑' : '↓';
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.state.currentPage = page;
    }
  }

  /**
   * Builds the list of page numbers/ellipses to render, e.g.
   * [1, 2, 3, '...', 8, 9, 10] — always showing the first page, the last
   * page, and the current page with one neighbour on each side.
   */
  get visiblePages(): (number | '...')[] {
    const total = this.totalPages;
    const current = this.state.currentPage;

    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages = new Set<number>([1, 2, 3, total - 2, total - 1, total, current - 1, current, current + 1]);
    const sorted = Array.from(pages)
      .filter((p) => p >= 1 && p <= total)
      .sort((a, b) => a - b);

    const result: (number | '...')[] = [];
    let previous = 0;
    for (const page of sorted) {
      if (previous && page - previous > 1) {
        result.push('...');
      }
      result.push(page);
      previous = page;
    }
    return result;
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
    this.notificationService.danger(`Employee "${fullName}" was successfully deleted.`);
    this.pendingDelete = null;
    this.refreshData();

    // Keep the current page in range in case the last item on the page was removed.
    if (this.state.currentPage > this.totalPages) {
      this.state.currentPage = this.totalPages;
    }
  }
}
