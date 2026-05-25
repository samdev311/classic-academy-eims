import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Departments() {
  const { user } = useAuth();
  const canEdit = ['admin', 'hr_manager'].includes(user?.role);
  const isAdmin = user?.role === 'admin';
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({ department_name: '', description: '' });
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');

  const load = () => api.get('/departments').then((r) => setDepartments(r.data.data));

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setForm({ department_name: '', description: '' });
    setEditingId(null);
    setShowModal(true);
  };

  const openEdit = (d) => {
    setForm({ department_name: d.department_name, description: d.description || '' });
    setEditingId(d.department_id);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/departments/${editingId}`, form);
      } else {
        await api.post('/departments', form);
      }
      setShowModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this department?')) return;
    try {
      await api.delete(`/departments/${id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Cannot delete — employees may be assigned');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Departments</h1>
          <p>Manage school organizational units</p>
        </div>
        {canEdit && <button className="btn-primary" onClick={openCreate}>+ Add Department</button>}
      </div>

      <div className="card">
        <table>
          <thead>
            <tr><th>Name</th><th>Description</th><th>Employees</th>{canEdit && <th>Actions</th>}</tr>
          </thead>
          <tbody>
            {departments.map((d) => (
              <tr key={d.department_id}>
                <td><strong>{d.department_name}</strong></td>
                <td>{d.description || '—'}</td>
                <td>{d.employee_count || 0}</td>
                {canEdit && (
                  <td>
                    <button className="btn-outline" style={{ marginRight: '0.5rem', padding: '0.3rem 0.6rem' }} onClick={() => openEdit(d)}>Edit</button>
                    {isAdmin && (
                      <button className="btn-danger" style={{ padding: '0.3rem 0.6rem' }} onClick={() => handleDelete(d.department_id)}>Delete</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingId ? 'Edit Department' : 'Add Department'}</h2>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Department Name</label>
                <input value={form.department_name} onChange={(e) => setForm({ ...form, department_name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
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
