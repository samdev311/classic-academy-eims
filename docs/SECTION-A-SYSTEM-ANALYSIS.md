# Section A: System Analysis and Design
## Classic Academy School — Employee Information Management System (EIMS)

**Location:** Ntarabana Sector, Rulindo District  
**Database:** `classic_academy_eims_db`  
**Stack:** React.js | Node.js + Express.js | MySQL

---

## 1. Identified Entities

| # | Entity | Description |
|---|--------|-------------|
| 1 | **Role** | Defines user access levels (Admin, HR Manager, Staff) |
| 2 | **User** | System accounts for authentication and authorization |
| 3 | **Department** | Organizational units (e.g. Science, Administration) |
| 4 | **Employee** | School staff records linked to a department |
| 5 | **Attendance** | Daily presence records per employee |
| 6 | **SalaryPayment** | Payroll records and payslip data per pay period |

> **Reports** are generated dynamically from Employee, Attendance, and SalaryPayment data — no separate report table is required (3NF).

---

## 2. Attributes (Normalized — 3NF)

### Role
| Attribute | Type | Notes |
|-----------|------|-------|
| role_id | INT PK | Surrogate key |
| role_name | VARCHAR(50) UNIQUE | admin, hr_manager, staff |
| description | TEXT | Optional |

### User
| Attribute | Type | Notes |
|-----------|------|-------|
| user_id | INT PK | Surrogate key |
| username | VARCHAR(50) UNIQUE | Login identifier |
| email | VARCHAR(100) UNIQUE | |
| password_hash | VARCHAR(255) | Bcrypt hashed — never plain text |
| role_id | INT FK → Role | RBAC link |
| is_active | BOOLEAN | Account status |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

### Department
| Attribute | Type | Notes |
|-----------|------|-------|
| department_id | INT PK | Surrogate key |
| department_name | VARCHAR(100) UNIQUE | |
| description | TEXT | Optional |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

### Employee
| Attribute | Type | Notes |
|-----------|------|-------|
| employee_id | INT PK | Surrogate key |
| employee_code | VARCHAR(20) UNIQUE | e.g. CA-2024-001 |
| first_name | VARCHAR(50) | |
| last_name | VARCHAR(50) | |
| email | VARCHAR(100) UNIQUE | |
| phone | VARCHAR(20) | |
| gender | ENUM | Male, Female, Other |
| date_of_birth | DATE | |
| hire_date | DATE | |
| department_id | INT FK → Department | |
| position | VARCHAR(100) | Job title |
| base_salary | DECIMAL(12,2) | Monthly base pay |
| photo_url | VARCHAR(255) | Uploaded document path |
| status | ENUM | active, inactive, terminated |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

### Attendance
| Attribute | Type | Notes |
|-----------|------|-------|
| attendance_id | INT PK | Surrogate key |
| employee_id | INT FK → Employee | |
| attendance_date | DATE | UNIQUE with employee_id |
| check_in | TIME | |
| check_out | TIME | Nullable |
| status | ENUM | present, absent, late, leave |
| notes | TEXT | Optional |
| recorded_by | INT FK → User | Who recorded it |
| created_at | TIMESTAMP | |

**Constraint:** `UNIQUE(employee_id, attendance_date)` — one record per employee per day.

### SalaryPayment
| Attribute | Type | Notes |
|-----------|------|-------|
| salary_id | INT PK | Surrogate key |
| employee_id | INT FK → Employee | |
| pay_period_start | DATE | |
| pay_period_end | DATE | |
| base_salary | DECIMAL(12,2) | Snapshot at payment time |
| allowances | DECIMAL(12,2) | Default 0 |
| deductions | DECIMAL(12,2) | Default 0 |
| net_salary | DECIMAL(12,2) | Computed: base + allowances - deductions |
| payment_date | DATE | |
| status | ENUM | pending, paid, cancelled |
| notes | TEXT | Optional |
| processed_by | INT FK → User | |
| created_at | TIMESTAMP | |

---

## 3. Relationships

| Relationship | Cardinality | Description |
|--------------|-------------|-------------|
| Role → User | 1 : N | One role assigned to many users |
| Department → Employee | 1 : N | One department has many employees |
| Employee → Attendance | 1 : N | One employee has many attendance records |
| Employee → SalaryPayment | 1 : N | One employee has many salary records |
| User → Attendance (recorded_by) | 1 : N | User records attendance |
| User → SalaryPayment (processed_by) | 1 : N | User processes salaries |

---

## 4. Entity-Relationship Diagram (ERD)

See `ERD.md` for the Mermaid diagram (render in GitHub, VS Code, or https://mermaid.live).

### Chen-style notation summary

```
┌─────────┐       ┌─────────┐       ┌────────────┐
│  ROLE   │──1:N──│  USER   │       │ DEPARTMENT │
└─────────┘       └─────────┘       └──────┬─────┘
                                           │ 1
                                           │
                                           │ N
                                    ┌──────▼─────┐
                                    │  EMPLOYEE  │
                                    └──────┬─────┘
                              ┌────────────┼────────────┐
                              │ N          │ N          │
                       ┌──────▼─────┐ ┌────▼──────┐     │
                       │ ATTENDANCE │ │  SALARY   │     │
                       └────────────┘ │  PAYMENT  │     │
                                      └───────────┘     │
```

---

## 5. Normalization Summary

| Form | How achieved |
|------|----------------|
| **1NF** | All attributes atomic; no repeating groups |
| **2NF** | All non-key attributes depend on full PK (surrogate keys used) |
| **3NF** | No transitive dependencies; department name stored only in `departments`, not duplicated in `employees` beyond FK |

---

## 6. Functional Requirements Mapping

| Module | Entities Used |
|--------|---------------|
| Authentication | User, Role |
| Department Management | Department |
| Employee Management | Employee, Department |
| Attendance Management | Attendance, Employee |
| Salary Management | SalaryPayment, Employee |
| Report Generation | Employee, Attendance, SalaryPayment (queries) |

---

## 7. Non-Functional Requirements

- **Security:** JWT tokens, bcrypt passwords, RBAC middleware
- **Availability:** Web-based, accessible from school LAN/internet
- **Performance:** Indexed FK columns and date fields
- **Maintainability:** REST API separation, normalized schema
- **Usability:** React dashboard with role-aware navigation
