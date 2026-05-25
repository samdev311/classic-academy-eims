import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Attendance() {
  const { user } = useAuth();
  const canEdit = ['admin', 'hr_manager'].includes(user?.role);
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [summary, setSummary] = useState(null);
  const [form, setForm] = useState({
    employee_id: '', attendance_date: new Date().toISOString().slice(0, 10),
    check_in: '07:30', check_out: '16:00', status: 'present', notes: '',
  });
  const [showModal, setShowModal] = useState(false);
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().slice(0, 10));

  const load = () => {
    api.get('/attendance', { params: { date_from: dateFilter, date_to: dateFilter } })
      .then((r) => setRecords(r.data.data));
    api.get('/attendance/report/summary', { params: { date_from: dateFilter, date_to: dateFilter } })
      .then((r) => setSummary(r.data.data));
  };

  useEffect(() => {
    api.get('/employees', { params: { status: 'active' } }).then((r) => setEmployees(r.data.data));
  }, []);

  useEffect(() => { load(); }, [dateFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/attendance', form);
    setShowModal(false);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Attendance</h1>
          <p>Record and track employee attendance</p>
        </div>
        {canEdit && <button className="btn-primary" onClick={() => setShowModal(true)}>+ Record Attendance</button>}
      </div>

      <div className="toolbar">
        <div className="form-group" style={{ marginBottom: 0, maxWidth: 200 }}>
          <label>Filter Date</label>
          <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
        </div>
      </div>

      {summary && (
        <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
          {summary.summary?.slice(0, 4).map((s) => (
            <div className="stat-card" key={s.employee_id}>
              <h3>{s.present_days}/{s.total_days}</h3>
              <p>{s.employee_name} — Present/Total</p>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <table>
          <thead>
            <tr><th>Employee</th><th>Date</th><th>Check In</th><th>Check Out</th><th>Status</th><th>Notes</th></tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)' }}>No records for this date</td></tr>
            ) : records.map((r) => (
              <tr key={r.attendance_id}>
                <td>{r.employee_name}</td>
                <td>{r.attendance_date?.slice(0, 10)}</td>
                <td>{r.check_in || '—'}</td>
                <td>{r.check_out || '—'}</td>
                <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                <td>{r.notes || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && canEdit && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Record Attendance</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Employee</label>
                <select value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })} required>
                  <option value="">Select employee...</option>
                  {employees.map((e) => (
                    <option key={e.employee_id} value={e.employee_id}>
                      {e.employee_code} — {e.first_name} {e.last_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" value={form.attendance_date} onChange={(e) => setForm({ ...form, attendance_date: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option>present</option><option>absent</option><option>late</option><option>leave</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Check In</label>
                  <input type="time" value={form.check_in} onChange={(e) => setForm({ ...form, check_in: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Check Out</label>
                  <input type="time" value={form.check_out} onChange={(e) => setForm({ ...form, check_out: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Notes</label>
                <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
