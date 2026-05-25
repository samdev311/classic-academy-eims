# Entity-Relationship Diagram — Classic Academy EIMS

> Open this file in VS Code (Mermaid preview), GitHub, or paste into [Mermaid Live Editor](https://mermaid.live).

## Relational ERD (Crow's Foot Notation)

```mermaid
erDiagram
    ROLES {
        int role_id PK
        varchar role_name UK
        text description
    }

    USERS {
        int user_id PK
        varchar username UK
        varchar email UK
        varchar password_hash
        int role_id FK
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    DEPARTMENTS {
        int department_id PK
        varchar department_name UK
        text description
        timestamp created_at
        timestamp updated_at
    }

    EMPLOYEES {
        int employee_id PK
        varchar employee_code UK
        varchar first_name
        varchar last_name
        varchar email UK
        varchar phone
        enum gender
        date date_of_birth
        date hire_date
        int department_id FK
        varchar position
        decimal base_salary
        varchar photo_url
        enum status
        timestamp created_at
        timestamp updated_at
    }

    ATTENDANCE {
        int attendance_id PK
        int employee_id FK
        date attendance_date
        time check_in
        time check_out
        enum status
        text notes
        int recorded_by FK
        timestamp created_at
    }

    SALARY_PAYMENTS {
        int salary_id PK
        int employee_id FK
        date pay_period_start
        date pay_period_end
        decimal base_salary
        decimal allowances
        decimal deductions
        decimal net_salary
        date payment_date
        enum status
        text notes
        int processed_by FK
        timestamp created_at
    }

    ROLES ||--o{ USERS : "has"
    DEPARTMENTS ||--o{ EMPLOYEES : "employs"
    EMPLOYEES ||--o{ ATTENDANCE : "records"
    EMPLOYEES ||--o{ SALARY_PAYMENTS : "receives"
    USERS ||--o{ ATTENDANCE : "records"
    USERS ||--o{ SALARY_PAYMENTS : "processes"
```

## Visual Reference (ASCII ERD)

```
    ┌──────────────────┐
    │      ROLES       │
    │──────────────────│
    │ PK role_id       │
    │    role_name     │
    │    description   │
    └────────┬─────────┘
             │ 1
             │
             │ N
    ┌────────▼─────────┐
    │      USERS       │
    │──────────────────│
    │ PK user_id       │
    │    username      │
    │    email         │
    │    password_hash │
    │ FK role_id       │
    │    is_active     │
    └────────┬─────────┘
             │
    ┌────────┴────────────────────────────────────────┐
    │ recorded_by                          processed_by│
    │                                                 │
┌───▼──────────────┐                    ┌───────────▼──────────┐
│   ATTENDANCE     │                    │   SALARY_PAYMENTS    │
│──────────────────│                    │──────────────────────│
│ PK attendance_id │                    │ PK salary_id         │
│ FK employee_id   │                    │ FK employee_id       │
│    attendance_date│                   │    pay_period_*      │
│    check_in/out  │                    │    net_salary        │
│    status        │                    │ FK processed_by      │
│ FK recorded_by   │                    └───────────▲──────────┘
└────────▲─────────┘                                │
         │ N                                        │ N
         │                                          │
         │ 1                              ┌─────────┴────────┐
    ┌────┴─────────────┐                   │    EMPLOYEES     │
    │    EMPLOYEES     │◄──────────────────│──────────────────│
    │──────────────────│         N       │ PK employee_id   │
    │ PK employee_id   │                   │    employee_code │
    │    employee_code │                   │ FK department_id │
    │ FK department_id │                   │    base_salary   │
    │    base_salary   │                   └─────────▲────────┘
    └────────▲─────────┘                             │
             │ N                                     │ 1
             │                                       │
             │ 1                          ┌──────────┴─────────┐
    ┌────────┴─────────┐                  │   DEPARTMENTS      │
    │   DEPARTMENTS    │                  │────────────────────│
    │──────────────────│                  │ PK department_id   │
    │ PK department_id │                  │    department_name │
    │    department_name│                 └────────────────────┘
    └──────────────────┘
```

## Export as PNG

1. Copy the Mermaid `erDiagram` block above.
2. Paste at https://mermaid.live
3. Click **Export** → PNG/SVG for submission.
