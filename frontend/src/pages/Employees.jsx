import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  employee_code: '', first_name: '', last_name: '', email: '', phone: '',
  gender: 'Male', date_of_birth: '', hire_date: '', department_id: '',
  position: '', base_salary: '', status: 'active',
};

export default function Employees() {
  const { user } = useAuth();
  const canEdit = ['admin', 'hr_manager'].includes(user?.role);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [photo, setPhoto] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    Promise.all([api.get('/employees'), api.get('/departments')])
      .then(([e, d]) => {
        setEmployees(e.data.data);
        setDepartments(d.data.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setPhoto(null);
    setShowModal(true);
  };

  const openEdit = (emp) => {
    setForm({
      employee_code: emp.employee_code,
      first_name: emp.first_name,
      last_name: emp.last_name,
      email: emp.email,
      phone: emp.phone || '',
      gender: emp.gender,
      date_of_birth: emp.date_of_birth?.slice(0, 10) || '',
      hire_date: emp.hire_date?.slice(0, 10) || '',
      department_id: emp.department_id,
      position: emp.position,
      base_salary: emp.base_salary,
      status: emp.status,
    });
    setEditingId(emp.employee_id);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (photo) fd.append('photo', photo);

    try {
      if (editingId) {
        await api.put(`/employees/${editingId}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/employees', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      setShowModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this employee?')) return;
    await api.delete(`/employees/${id}`);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Employees</h1>
          <p>Register and manage school staff</p>
        </div>
        {canEdit && <button className="btn-primary" onClick={openCreate}>+ Register Employee</button>}
      </div>

      <div className="card">
        {loading ? <p>Loading...</p> : (
          <table>
            <thead>
              <tr>
                <th>Code</th><th>Name</th><th>Department</th><th>Position</th>
                <th>Salary (RWF)</th><th>Status</th>{canEdit && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {employees.map((e) => (
                <tr key={e.employee_id}>
                  <td>{e.employee_code}</td>
                  <td>{e.first_name} {e.last_name}</td>
                  <td>{e.department_name}</td>
                  <td>{e.position}</td>
                  <td>{Number(e.base_salary).toLocaleString()}</td>
                  <td><span className={`badge badge-${e.status}`}>{e.status}</span></td>
                  {canEdit && (
                    <td>
                      <button className="btn-outline" style={{ marginRight: '0.5rem', padding: '0.3rem 0.6rem' }} onClick={() => openEdit(e)}>Edit</button>
                      {user?.role === 'admin' && (
                        <button className="btn-danger" style={{ padding: '0.3rem 0.6rem' }} onClick={() => handleDelete(e.employee_id)}>Delete</button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingId ? 'Edit Employee' : 'Register Employee'}</h2>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label>Employee Code</label>
                  <input value={form.employee_code} onChange={(e) => setForm({ ...form, employee_code: e.target.value })} required disabled={!!editingId} />
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <select value={form.department_id} onChange={(e) => setForm({ ...form, department_id: e.target.value })} required>
                    <option value="">Select...</option>
                    {departments.map((d) => (
                      <option key={d.department_id} value={d.department_id}>{d.department_name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>First Name</label>
                  <input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Position</label>
                  <input value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Base Salary (RWF)</label>
                  <input type="number" value={form.base_salary} onChange={(e) => setForm({ ...form, base_salary: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Hire Date</label>
                  <input type="date" value={form.hire_date} onChange={(e) => setForm({ ...form, hire_date: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Upload Photo/Document</label>
                  <input type="file" accept="image/*,.pdf" onChange={(e) => setPhoto(e.target.files[0])} />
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
    </div>
  );
}
