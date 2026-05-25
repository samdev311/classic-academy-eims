import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const defaultForm = () => ({
  employee_id: '',
  attendance_date: new Date().toISOString().slice(0, 10),
  check_in: '07:30',
  check_out: '16:00',
  status: 'present',
  notes: '',
});

const formatTimeDisplay = (t) => {
  if (!t) return '—';
  const s = String(t);
  return s.length >= 5 ? s.slice(0, 5) : s;
};

export default function Attendance() {
  const { user } = useAuth();
  const canRecord = ['admin', 'hr_manager', 'staff'].includes(user?.role);
  const canDelete = ['admin', 'hr_manager'].includes(user?.role);

  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [summary, setSummary] = useState(null);
  const [form, setForm] = useState(defaultForm());
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [attRes, sumRes] = await Promise.all([
        api.get('/attendance', { params: { date_from: dateFilter, date_to: dateFilter } }),
        api.get('/attendance/report/summary', { params: { date_from: dateFilter, date_to: dateFilter } }),
      ]);
      setRecords(attRes.data.data || []);
      setSummary(sumRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load attendance records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get('/employees', { params: { status: 'active' } })
      .then((r) => setEmployees(r.data.data || []))
      .catch(() => setError('Could not load employees. Add employees first.'));
  }, []);

  useEffect(() => { load(); }, [dateFilter]);

  const openRecord = (record = null) => {
    setError('');
    setSuccess('');
    if (record) {
      setEditingId(record.attendance_id);
      setForm({
        employee_id: String(record.employee_id),
        attendance_date: record.attendance_date?.slice(0, 10) || dateFilter,
        check_in: formatTimeDisplay(record.check_in) === '—' ? '' : formatTimeDisplay(record.check_in),
        check_out: formatTimeDisplay(record.check_out) === '—' ? '' : formatTimeDisplay(record.check_out),
        status: record.status || 'present',
        notes: record.notes || '',
      });
    } else {
      setEditingId(null);
      setForm({ ...defaultForm(), attendance_date: dateFilter });
    }
    setShowModal(true);
  };

  const handleStatusChange = (status) => {
    setForm((f) => ({
      ...f,
      status,
      check_in: status === 'absent' || status === 'leave' ? '' : (f.check_in || '07:30'),
      check_out: status === 'absent' || status === 'leave' ? '' : (f.check_out || '16:00'),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    if (!form.employee_id) {
      setError('Please select an employee');
      setSubmitting(false);
      return;
    }

    const payload = {
      employee_id: parseInt(form.employee_id, 10),
      attendance_date: form.attendance_date,
      status: form.status,
      notes: form.notes || null,
      check_in: form.check_in || null,
      check_out: form.check_out || null,
    };

    try {
      if (editingId) {
        await api.put(`/attendance/${editingId}`, payload);
        setSuccess('Attendance updated successfully');
      } else {
        await api.post('/attendance', payload);
        setSuccess('Attendance recorded successfully');
      }
      setShowModal(false);
      setEditingId(null);
      setForm(defaultForm());
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save attendance');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickRecord = (e) => handleSubmit(e);

  const handleDelete = async (id) => {
    if (!confirm('Delete this attendance record?')) return;
    try {
      await api.delete(`/attendance/${id}`);
      setSuccess('Record deleted');
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete');
    }
  };

  const showTimeFields = form.status === 'present' || form.status === 'late';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Attendance</h1>
          <p>Record and track daily employee attendance</p>
        </div>
        {canRecord && (
          <button className="btn-primary" onClick={() => openRecord()}>
            + Record Attendance
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {canRecord && employees.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem', color: 'var(--primary)', marginBottom: '1rem' }}>
            Quick Record — {dateFilter}
          </h2>
          <form onSubmit={handleQuickRecord}>
            <div className="grid-2">
              <div className="form-group">
                <label>Employee *</label>
                <select
                  value={form.employee_id}
                  onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
                  required
                >
                  <option value="">Select employee...</option>
                  {employees.map((emp) => (
                    <option key={emp.employee_id} value={emp.employee_id}>
                      {emp.employee_code} — {emp.first_name} {emp.last_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Date *</label>
                <input
                  type="date"
                  value={form.attendance_date}
                  onChange={(e) => {
                    setForm({ ...form, attendance_date: e.target.value });
                    setDateFilter(e.target.value);
                  }}
                  required
                />
              </div>
              <div className="form-group">
                <label>Status *</label>
                <select value={form.status} onChange={(e) => handleStatusChange(e.target.value)}>
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="late">Late</option>
                  <option value="leave">Leave</option>
                </select>
              </div>
              {showTimeFields && (
                <>
                  <div className="form-group">
                    <label>Check In</label>
                    <input
                      type="time"
                      value={form.check_in}
                      onChange={(e) => setForm({ ...form, check_in: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Check Out</label>
                    <input
                      type="time"
                      value={form.check_out}
                      onChange={(e) => setForm({ ...form, check_out: e.target.value })}
                    />
                  </div>
                </>
              )}
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Notes</label>
                <input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Optional remarks"
                />
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Attendance'}
            </button>
          </form>
        </div>
      )}

      {canRecord && employees.length === 0 && (
        <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
          No active employees found. Add employees first before recording attendance.
        </div>
      )}

      <div className="toolbar">
        <div className="form-group" style={{ marginBottom: 0, maxWidth: 200 }}>
          <label>View Date</label>
          <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
        </div>
      </div>

      {summary?.summary?.length > 0 && (
        <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
          {summary.summary.slice(0, 4).map((s) => (
            <div className="stat-card" key={s.employee_id}>
              <h3>{s.present_days ?? 0}/{s.total_days ?? 0}</h3>
              <p>{s.employee_name} — Present/Total</p>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <h2 style={{ fontSize: '1.1rem', color: 'var(--primary)', marginBottom: '1rem' }}>
          Records for {dateFilter}
        </h2>
        {loading ? (
          <p style={{ color: 'var(--muted)' }}>Loading...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Date</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Status</th>
                <th>Notes</th>
                {canRecord && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan={canRecord ? 7 : 6} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                    No attendance recorded for this date. Use the form above to record.
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r.attendance_id}>
                    <td>{r.employee_name}</td>
                    <td>{r.attendance_date?.slice(0, 10)}</td>
                    <td>{formatTimeDisplay(r.check_in)}</td>
                    <td>{formatTimeDisplay(r.check_out)}</td>
                    <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                    <td>{r.notes || '—'}</td>
                    {canRecord && (
                      <td>
                        <button
                          className="btn-outline"
                          style={{ padding: '0.3rem 0.6rem', marginRight: '0.5rem' }}
                          onClick={() => openRecord(r)}
                        >
                          Edit
                        </button>
                        {canDelete && (
                          <button
                            className="btn-danger"
                            style={{ padding: '0.3rem 0.6rem' }}
                            onClick={() => handleDelete(r.attendance_id)}
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {showModal && canRecord && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingId ? 'Edit Attendance' : 'Record Attendance'}</h2>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Employee *</label>
                <select
                  value={form.employee_id}
                  onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
                  required
                  disabled={!!editingId}
                >
                  <option value="">Select employee...</option>
                  {employees.map((emp) => (
                    <option key={emp.employee_id} value={emp.employee_id}>
                      {emp.employee_code} — {emp.first_name} {emp.last_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Date *</label>
                  <input
                    type="date"
                    value={form.attendance_date}
                    onChange={(e) => setForm({ ...form, attendance_date: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Status *</label>
                  <select value={form.status} onChange={(e) => handleStatusChange(e.target.value)}>
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                    <option value="late">Late</option>
                    <option value="leave">Leave</option>
                  </select>
                </div>
                {showTimeFields && (
                  <>
                    <div className="form-group">
                      <label>Check In</label>
                      <input
                        type="time"
                        value={form.check_in}
                        onChange={(e) => setForm({ ...form, check_in: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Check Out</label>
                      <input
                        type="time"
                        value={form.check_out}
                        onChange={(e) => setForm({ ...form, check_out: e.target.value })}
                      />
                    </div>
                  </>
                )}
              </div>
              <div className="form-group">
                <label>Notes</label>
                <input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Optional"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-outline" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editingId ? 'Update' : 'Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
