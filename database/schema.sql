-- ============================================================
-- Classic Academy EIMS - Database Schema
-- Database: classic_academy_eims_db
-- Section B: Database Implementation
-- ============================================================

CREATE DATABASE IF NOT EXISTS classic_academy_eims_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE classic_academy_eims_db;

-- ------------------------------------------------------------
-- 1. ROLES
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
  role_id       INT AUTO_INCREMENT PRIMARY KEY,
  role_name     VARCHAR(50) NOT NULL UNIQUE,
  description   TEXT,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 2. USERS (Authentication)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50) NOT NULL UNIQUE,
  email         VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role_id       INT NOT NULL,
  is_active     TINYINT(1) DEFAULT 1,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(role_id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 3. DEPARTMENTS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS departments (
  department_id   INT AUTO_INCREMENT PRIMARY KEY,
  department_name VARCHAR(100) NOT NULL UNIQUE,
  description     TEXT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 4. EMPLOYEES
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS employees (
  employee_id    INT AUTO_INCREMENT PRIMARY KEY,
  employee_code  VARCHAR(20) NOT NULL UNIQUE,
  first_name     VARCHAR(50) NOT NULL,
  last_name      VARCHAR(50) NOT NULL,
  email          VARCHAR(100) NOT NULL UNIQUE,
  phone          VARCHAR(20),
  gender         ENUM('Male','Female','Other') DEFAULT 'Male',
  date_of_birth  DATE,
  hire_date      DATE NOT NULL,
  department_id  INT NOT NULL,
  position       VARCHAR(100) NOT NULL,
  base_salary    DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  photo_url      VARCHAR(255),
  status         ENUM('active','inactive','terminated') DEFAULT 'active',
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_employees_department FOREIGN KEY (department_id)
    REFERENCES departments(department_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 5. ATTENDANCE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS attendance (
  attendance_id   INT AUTO_INCREMENT PRIMARY KEY,
  employee_id     INT NOT NULL,
  attendance_date DATE NOT NULL,
  check_in        TIME,
  check_out       TIME,
  status          ENUM('present','absent','late','leave') DEFAULT 'present',
  notes           TEXT,
  recorded_by     INT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_attendance_employee FOREIGN KEY (employee_id)
    REFERENCES employees(employee_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_attendance_user FOREIGN KEY (recorded_by)
    REFERENCES users(user_id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT uq_employee_date UNIQUE (employee_id, attendance_date)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 6. SALARY PAYMENTS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS salary_payments (
  salary_id         INT AUTO_INCREMENT PRIMARY KEY,
  employee_id       INT NOT NULL,
  pay_period_start  DATE NOT NULL,
  pay_period_end    DATE NOT NULL,
  base_salary       DECIMAL(12,2) NOT NULL,
  allowances        DECIMAL(12,2) DEFAULT 0.00,
  deductions        DECIMAL(12,2) DEFAULT 0.00,
  net_salary        DECIMAL(12,2) NOT NULL,
  payment_date      DATE NOT NULL,
  status            ENUM('pending','paid','cancelled') DEFAULT 'pending',
  notes             TEXT,
  processed_by      INT,
  created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_salary_employee FOREIGN KEY (employee_id)
    REFERENCES employees(employee_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_salary_user FOREIGN KEY (processed_by)
    REFERENCES users(user_id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- INDEXES (Performance)
-- ------------------------------------------------------------
CREATE INDEX idx_employees_department ON employees(department_id);
CREATE INDEX idx_employees_status ON employees(status);
CREATE INDEX idx_attendance_date ON attendance(attendance_date);
CREATE INDEX idx_attendance_employee ON attendance(employee_id);
CREATE INDEX idx_salary_employee ON salary_payments(employee_id);
CREATE INDEX idx_salary_period ON salary_payments(pay_period_start, pay_period_end);
