import { useEffect, useState } from 'react';
import api from '../api/client';

export default function Dashboard() {
  const [stats, setStats] = useState({ employees: 0, departments: 0, todayPresent: 0, pendingSalaries: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/employees'),
      api.get('/departments'),
      api.get('/attendance', { params: { date_from: new Date().toISOString().slice(0, 10) } }),
      api.get('/salaries', { params: { status: 'pending' } }),
    ])
      .then(([emp, dept, att, sal]) => {
        setStats({
          employees: emp.data.data.filter((e) => e.status === 'active').length,
          departments: dept.data.data.length,
          todayPresent: att.data.data.filter((a) => a.status === 'present').length,
          pendingSalaries: sal.data.data.length,
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Classic Academy School — Administrative Overview</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>{loading ? '—' : stats.employees}</h3>
          <p>Active Employees</p>
        </div>
        <div className="stat-card">
          <h3>{loading ? '—' : stats.departments}</h3>
          <p>Departments</p>
        </div>
        <div className="stat-card">
          <h3>{loading ? '—' : stats.todayPresent}</h3>
          <p>Present Today</p>
        </div>
        <div className="stat-card">
          <h3>{loading ? '—' : stats.pendingSalaries}</h3>
          <p>Pending Salaries</p>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '1rem', color: 'var(--primary)' }}>System Modules</h2>
        <ul style={{ listStyle: 'none', display: 'grid', gap: '0.75rem' }}>
          {[
            ['Employee Management', 'Register, edit, delete, and upload employee records'],
            ['Department Management', 'Organize staff by academic and admin departments'],
            ['Attendance Tracking', 'Record daily presence and generate summaries'],
            ['Salary Management', 'Process payroll and generate payslips'],
            ['Reports', 'Employee, attendance, and salary reports'],
          ].map(([title, desc]) => (
            <li key={title} style={{ padding: '0.75rem', background: 'var(--bg)', borderRadius: '8px' }}>
              <strong>{title}</strong>
              <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
