import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Salaries() {
  const { user } = useAuth();
  const canEdit = ['admin', 'hr_manager'].includes(user?.role);
  const [salaries, setSalaries] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [payslip, setPayslip] = useState(null);
  const [form, setForm] = useState({
    employee_id: '', pay_period_start: '', pay_period_end: '',
    base_salary: '', allowances: '0', deductions: '0',
    payment_date: new Date().toISOString().slice(0, 10), status: 'pending', notes: '',
  });
  const [showModal, setShowModal] = useState(false);

  const load = () => api.get('/salaries').then((r) => setSalaries(r.data.data));

  useEffect(() => {
    load();
    api.get('/employees', { params: { status: 'active' } }).then((r) => setEmployees(r.data.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/salaries', form);
    setShowModal(false);
    load();
  };

  const viewPayslip = async (id) => {
    const res = await api.get(`/salaries/${id}/payslip`);
    setPayslip(res.data.data);
  };

  const markPaid = async (id) => {
    await api.put(`/salaries/${id}`, { status: 'paid', payment_date: new Date().toISOString().slice(0, 10) });
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Salaries</h1>
          <p>Record payments and generate payslips</p>
        </div>
        {canEdit && <button className="btn-primary" onClick={() => setShowModal(true)}>+ Record Payment</button>}
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Employee</th><th>Period</th><th>Net (RWF)</th>
              <th>Payment Date</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {salaries.map((s) => (
              <tr key={s.salary_id}>
                <td>{s.employee_name}</td>
                <td>{s.pay_period_start?.slice(0, 10)} — {s.pay_period_end?.slice(0, 10)}</td>
                <td>{Number(s.net_salary).toLocaleString()}</td>
                <td>{s.payment_date?.slice(0, 10)}</td>
                <td><span className={`badge badge-${s.status}`}>{s.status}</span></td>
                <td>
                  <button className="btn-outline" style={{ padding: '0.3rem 0.6rem', marginRight: '0.5rem' }} onClick={() => viewPayslip(s.salary_id)}>Payslip</button>
                  {canEdit && s.status === 'pending' && (
                    <button className="btn-accent" style={{ padding: '0.3rem 0.6rem' }} onClick={() => markPaid(s.salary_id)}>Mark Paid</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && canEdit && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Record Salary Payment</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Employee</label>
                <select value={form.employee_id} onChange={(e) => {
                  const emp = employees.find((x) => x.employee_id == e.target.value);
                  setForm({ ...form, employee_id: e.target.value, base_salary: emp?.base_salary || '' });
                }} required>
                  <option value="">Select...</option>
                  {employees.map((e) => (
                    <option key={e.employee_id} value={e.employee_id}>
                      {e.first_name} {e.last_name} — {Number(e.base_salary).toLocaleString()} RWF
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Period Start</label>
                  <input type="date" value={form.pay_period_start} onChange={(e) => setForm({ ...form, pay_period_start: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Period End</label>
                  <input type="date" value={form.pay_period_end} onChange={(e) => setForm({ ...form, pay_period_end: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Base Salary</label>
                  <input type="number" value={form.base_salary} onChange={(e) => setForm({ ...form, base_salary: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Allowances</label>
                  <input type="number" value={form.allowances} onChange={(e) => setForm({ ...form, allowances: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Deductions</label>
                  <input type="number" value={form.deductions} onChange={(e) => setForm({ ...form, deductions: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Payment Date</label>
                  <input type="date" value={form.payment_date} onChange={(e) => setForm({ ...form, payment_date: e.target.value })} required />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {payslip && (
        <div className="modal-overlay" onClick={() => setPayslip(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Payslip — {payslip.first_name} {payslip.last_name}</h2>
            <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>Classic Academy School</p>
            <table>
              <tbody>
                <tr><td>Employee Code</td><td>{payslip.employee_code}</td></tr>
                <tr><td>Department</td><td>{payslip.department_name}</td></tr>
                <tr><td>Position</td><td>{payslip.position}</td></tr>
                <tr><td>Pay Period</td><td>{payslip.pay_period_start?.slice(0,10)} — {payslip.pay_period_end?.slice(0,10)}</td></tr>
                <tr><td>Base Salary</td><td>{Number(payslip.base_salary).toLocaleString()} RWF</td></tr>
                <tr><td>Allowances</td><td>{Number(payslip.allowances).toLocaleString()} RWF</td></tr>
                <tr><td>Deductions</td><td>{Number(payslip.deductions).toLocaleString()} RWF</td></tr>
                <tr><td><strong>Net Salary</strong></td><td><strong>{Number(payslip.net_salary).toLocaleString()} RWF</strong></td></tr>
                <tr><td>Status</td><td><span className={`badge badge-${payslip.status}`}>{payslip.status}</span></td></tr>
              </tbody>
            </table>
            <div className="modal-actions">
              <button className="btn-primary" onClick={() => setPayslip(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
