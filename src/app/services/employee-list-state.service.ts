import { Injectable } from '@angular/core';

export type SortField = 'id' | 'firstName' | 'username' | 'email' | 'group' | 'basicSalary' | 'status' | 'description';
export type SortDirection = 'asc' | 'desc';

/**
 * Holds the Employee List page's search/filter/sort/pagination UI state.
 *
 * Because this is a singleton (`providedIn: 'root'`), it stays alive for the
 * whole app session. Navigating to a detail/edit/add page destroys the
 * EmployeeListComponent, but this service is not destroyed, so when the user
 * navigates back to the list, their search term, filters, sort column, page
 * size, and current page are all restored instead of resetting to defaults.
 */
@Injectable({
  providedIn: 'root'
})
export class EmployeeListStateService {
  searchTerm = '';
  statusFilter = '';
  groupFilter = '';

  sortField: SortField | null = null;
  sortDirection: SortDirection = 'asc';

  pageSize = 10;
  currentPage = 1;
}
