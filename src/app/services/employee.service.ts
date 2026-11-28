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

const GROUPS = ['Finance', 'Human Resources', 'IT', 'Marketing', 'Operations', 'Sales', 'Legal', 'Procurement'];

const STATUSES = ['Active', 'Inactive', 'On Leave', 'Probation'];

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

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  /** 100 dummy employee records generated once when the service is created. */
  private readonly employees: Employee[] = buildEmployees(100);

  getAll(): Employee[] {
    return this.employees;
  }

  getById(id: number): Employee | undefined {
    return this.employees.find((e) => e.id === id);
  }

  /** Adds a new employee to the in-memory list and returns the created record. */
  add(employee: Omit<Employee, 'id'>): Employee {
    const nextId = this.employees.length
      ? Math.max(...this.employees.map((e) => e.id)) + 1
      : 1;
    const newEmployee: Employee = { id: nextId, ...employee };
    this.employees.unshift(newEmployee);
    return newEmployee;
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
}
