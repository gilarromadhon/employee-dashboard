# Employee App

Project Angular untuk menampilkan data employee.

## Model Employee

```ts
interface Employee {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  birthDate: Date;
  basicSalary: number;
  status: string;
  group: string;
  description: Date;
}
```

## Cara menjalankan

```bash
npm install
npm start
```

Lalu buka `http://localhost:4200`.

## Catatan

- 100 data dummy di-generate otomatis saat `EmployeeService` dibuat (lihat `buildEmployees(100)`),
  menggunakan random generator ber-seed supaya datanya konsisten setiap kali di-reload.
