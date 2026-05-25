# Classic Academy School — Employee Information Management System (EIMS)

**Location:** Ntarabana Sector, Rulindo District  
**Stack:** React.js | Node.js + Express.js | MySQL | Postman

---

## Project Structure

```
classic-academy-eims/
├── docs/                    # Section A: Analysis & ERD
├── database/                # Section B: MySQL schema, seed, CRUD examples
├── backend/                 # Section C: REST API + JWT
├── frontend/                # Section D: React UI
└── postman/                 # API testing collection
```

---

## Section A: System Analysis

- **Entities:** Role, User, Department, Employee, Attendance, SalaryPayment
- **Documentation:** `docs/SECTION-A-SYSTEM-ANALYSIS.md`
- **ERD (Mermaid):** `docs/ERD.md` — export PNG via [mermaid.live](https://mermaid.live)

---

## Section B: Database Setup

### 1. Create database and tables

```bash
mysql -u root -p < database/schema.sql
```

### 2. Optional sample data (departments, employees)

```bash
mysql -u root -p < database/seed.sql
```

### 3. CRUD examples

See `database/crud_examples.sql`

---

## Section C: Backend Setup

```bash
cd backend
copy .env.example .env
npm install
npm run seed
npm run dev
```

API runs at **http://localhost:5000**

| Variable | Default |
|----------|---------|
| DB_NAME | classic_academy_eims_db |
| JWT_SECRET | (set in .env) |
| PORT | 5000 |

**Default login:** `admin` / `Admin@123`

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Public signup (staff role) |
| POST | `/api/auth/login` | Login (returns JWT) |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/profile` | Current user |
| CRUD | `/api/departments` | Department management |
| CRUD | `/api/employees` | Employee management (+ file upload) |
| GET/POST | `/api/attendance` | Attendance records |
| GET | `/api/attendance/report/summary` | Attendance summary |
| CRUD | `/api/salaries` | Salary payments |
| GET | `/api/salaries/:id/payslip` | Payslip |
| GET | `/api/reports/employees` | Employee report |
| GET | `/api/reports/attendance` | Attendance report |
| GET | `/api/reports/salary` | Salary report |

### Postman

Import `postman/Classic_Academy_EIMS.postman_collection.json`  
Run **Login** first — token is saved automatically.

---

## Section D: Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

UI runs at **http://localhost:3000**

### Pages

- Login (improved error messages)
- Signup (create account)
- Dashboard
- Employees (register, edit, delete, upload)
- Departments
- Attendance
- Salaries (payslip)
- Reports

---

## Roles (RBAC)

| Role | Permissions |
|------|-------------|
| admin | Full access |
| hr_manager | Employees, departments, attendance, salaries, reports |
| staff | Read-only (extend as needed) |

---

## Submission Checklist

- [x] Section A: Entities, normalized attributes, ERD
- [x] Section B: `classic_academy_eims_db` + CRUD SQL
- [x] Section C: REST APIs, JWT, MySQL, error handling
- [x] Section D: Login, Dashboard, Employee, Department, Attendance, Salary pages
- [x] Postman collection for API testing
