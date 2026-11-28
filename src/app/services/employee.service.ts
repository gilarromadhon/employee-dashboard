import { Injectable } from '@angular/core';
import { Employee } from '../models/employee.model';

const FIRST_NAMES = [
  'Ahmad', 'Budi', 'Citra', 'Dewi', 'Eka', 'Fajar', 'Gita', 'Hendra', 'Indah', 'Joko',
  'Kartika', 'Lukman', 'Mega', 'Nanda', 'Oki', 'Putri', 'Qori', 'Rizky', 'Sari', 'Taufik',
  'Umar', 'Vina', 'Wahyu', 'Xenia', 'Yusuf', 'Zahra', 'Agus', 'Bayu', 'Clara', 'Dedi'
];

const LAST_NAMES = [
  'Santoso', 'Wijaya', 'Kusuma', 'Pratama', 'Saputra', 'Hidayat', 'Nugraha', 'Setiawan',
  'Hakim', 'Lestari', 'Permana', 'Wibowo', 'Firmansyah', 'Maharani', 'Suryadi', 'Anggraini',
  'Gunawan', 'Haryanto', 'Mulyadi', 'Rahayu'
];

const GROUPS = [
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

const STATUSES = ['Active', 'Inactive', 'On Leave', 'Probation'];

const STORAGE_KEY = 'employee-app.employees';

/** Simple seeded pseudo-random generator so the dummy data is reproducible. */
function mulberry32(seed: number): () => number {
  return function (): number {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

function randomDateBetween(rng: () => number, start: Date, end: Date): Date {
  const startMs = start.getTime();
  const endMs = end.getTime();
  return new Date(startMs + rng() * (endMs - startMs));
}

function buildEmployees(count: number): Employee[] {
  const rng = mulberry32(20261127);
  const employees: Employee[] = [];
  const usedUsernames = new Set<string>();

  for (let i = 1; i <= count; i++) {
    const firstName = pick(rng, FIRST_NAMES);
    const lastName = pick(rng, LAST_NAMES);

    let username = `${firstName}.${lastName}`.toLowerCase();
    if (usedUsernames.has(username)) {
      username = `${username}${i}`;
    }
    usedUsernames.add(username);

    const email = `${username}@company.com`;
    const birthDate = randomDateBetween(rng, new Date(1970, 0, 1), new Date(2002, 11, 31));
    const basicSalary = Math.round((5_000_000 + rng() * 20_000_000) * 100) / 100;
    const status = pick(rng, STATUSES);
    const group = pick(rng, GROUPS);
    const description = randomDateBetween(rng, new Date(2015, 0, 1), new Date(2026, 10, 27));

    employees.push({
      id: i,
      username,
      firstName,
      lastName,
      email,
      birthDate,
      basicSalary,
      status,
      group,
      description
    });
  }

  return employees;
}

/** Converts an Employee (with Date objects) into a JSON-safe plain object. */
function toStorable(employee: Employee): Record<string, unknown> {
  return {
    ...employee,
    birthDate: employee.birthDate.toISOString(),
    description: employee.description.toISOString()
  };
}

/** Parses a plain object back from localStorage into an Employee (restoring Date objects). */
function fromStorable(raw: Record<string, unknown>): Employee {
  return {
    id: Number(raw['id']),
    username: String(raw['username']),
    firstName: String(raw['firstName']),
    lastName: String(raw['lastName']),
    email: String(raw['email']),
    birthDate: new Date(raw['birthDate'] as string),
    basicSalary: Number(raw['basicSalary']),
    status: String(raw['status']),
    group: String(raw['group']),
    description: new Date(raw['description'] as string)
  };
}

function loadFromStorage(): Employee[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return null;
    }
    return parsed.map(fromStorable);
  } catch {
    // Corrupted or inaccessible storage: fall back to generating fresh dummy data.
    return null;
  }
}

function saveToStorage(employees: Employee[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(employees.map(toStorable)));
  } catch {
    // Storage unavailable (e.g. quota exceeded or disabled) — silently skip persistence.
  }
}

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  /**
   * The working employee list. On first load this comes from localStorage if a
   * previous session already saved data there; otherwise 100 fresh dummy records
   * are generated and immediately persisted, so a page refresh never resets
   * additions or deletions back to the original 100.
   */
  private readonly employees: Employee[] = loadFromStorage() ?? this.seedAndPersist();

  private seedAndPersist(): Employee[] {
    const seeded = buildEmployees(100);
    saveToStorage(seeded);
    return seeded;
  }

  private persist(): void {
    saveToStorage(this.employees);
  }

  getAll(): Employee[] {
    return this.employees;
  }

  getById(id: number): Employee | undefined {
    return this.employees.find((e) => e.id === id);
  }

  /** Adds a new employee, persists the change, and returns the created record. */
  add(employee: Omit<Employee, 'id'>): Employee {
    const nextId = this.employees.length
      ? Math.max(...this.employees.map((e) => e.id)) + 1
      : 1;
    const newEmployee: Employee = { id: nextId, ...employee };
    this.employees.unshift(newEmployee);
    this.persist();
    return newEmployee;
  }

  /** Updates an existing employee in place and persists the change. */
  update(id: number, changes: Omit<Employee, 'id'>): Employee | undefined {
    const index = this.employees.findIndex((e) => e.id === id);
    if (index === -1) {
      return undefined;
    }
    const updated: Employee = { id, ...changes };
    this.employees[index] = updated;
    this.persist();
    return updated;
  }

  /** Removes an employee and persists the change. Returns true if a record was removed. */
  delete(id: number): boolean {
    const index = this.employees.findIndex((e) => e.id === id);
    if (index === -1) {
      return false;
    }
    this.employees.splice(index, 1);
    this.persist();
    return true;
  }

  search(term: string): Employee[] {
    const lower = term.trim().toLowerCase();
    if (!lower) {
      return this.employees;
    }
    return this.employees.filter((e) =>
      `${e.firstName} ${e.lastName} ${e.username} ${e.email} ${e.group}`
        .toLowerCase()
        .includes(lower)
    );
  }

  /** Distinct status values present in the dataset, for a filter dropdown. */
  getStatusOptions(): string[] {
    return Array.from(new Set(this.employees.map((e) => e.status))).sort();
  }

  /** Distinct group/department values present in the dataset, for a filter dropdown. */
  getGroupOptions(): string[] {
    return Array.from(new Set(this.employees.map((e) => e.group))).sort();
  }

  /** Summary numbers shown on the dashboard's stat cards. */
  getStats() {
    const total = this.employees.length;
    const active = this.employees.filter((e) => e.status === 'Active').length;
    const totalDepartment = new Set(this.employees.map((e) => e.group)).size;

    const now = new Date();
    const avgTenureYears =
      this.employees.reduce((sum, e) => {
        const years = (now.getTime() - e.description.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
        return sum + Math.max(years, 0);
      }, 0) / (total || 1);

    return {
      total,
      active,
      totalDepartment,
      avgTenureYears: Math.round(avgTenureYears * 10) / 10
    };
  }
}
