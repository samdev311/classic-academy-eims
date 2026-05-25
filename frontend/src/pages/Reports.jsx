import { useState } from 'react';
import api from '../api/client';

export default function Reports() {
  const [activeTab, setActiveTab] = useState('employees');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const generate = async () => {
    setLoading(true);
    try {
      const params = {};
      if (dateFrom) params.date_from = dateFrom;
      if (dateTo) params.date_to = dateTo;
      const res = await api.get(`/reports/${activeTab}`, { params });
      setData(res.data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Reports</h1>
          <p>Generate employee, attendance, and salary reports</p>
        </div>
      </div>

      <div className="toolbar">
        {['employees', 'attendance', 'salary'].map((tab) => (
          <button
            key={tab}
            className={activeTab === tab ? 'btn-primary' : 'btn-outline'}
            onClick={() => { setActiveTab(tab); setData(null); }}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)} Report
          </button>
        ))}
      </div>

      {(activeTab === 'attendance' || activeTab === 'salary') && (
        <div className="toolbar grid-2" style={{ maxWidth: 500 }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>From</label>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>To</label>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </div>
        </div>
      )}

      <button className="btn-accent" onClick={generate} disabled={loading} style={{ marginBottom: '1.5rem' }}>
        {loading ? 'Generating...' : 'Generate Report'}
      </button>

      {data && (
        <div className="card">
          {activeTab === 'employees' && (
            <>
              <h3 style={{ marginBottom: '1rem' }}>By Department</h3>
              <table style={{ marginBottom: '2rem' }}>
                <thead><tr><th>Department</th><th>Total</th><th>Active</th><th>Avg Salary</th></tr></thead>
                <tbody>
                  {data.byDepartment?.map((d) => (
                    <tr key={d.department_name}>
                      <td>{d.department_name}</td>
                      <td>{d.total}</td>
                      <td>{d.active_count}</td>
                      <td>{d.avg_salary ? Number(d.avg_salary).toLocaleString() : '—'} RWF</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <h3 style={{ marginBottom: '1rem' }}>All Employees</h3>
              <table>
                <thead><tr><th>Code</th><th>Name</th><th>Dept</th><th>Position</th><th>Salary</th><th>Status</th></tr></thead>
                <tbody>
                  {data.employees?.map((e) => (
                    <tr key={e.employee_code}>
                      <td>{e.employee_code}</td>
                      <td>{e.full_name}</td>
                      <td>{e.department_name}</td>
                      <td>{e.position}</td>
                      <td>{Number(e.base_salary).toLocaleString()}</td>
                      <td><span className={`badge badge-${e.status}`}>{e.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {activeTab === 'attendance' && (
            <table>
              <thead><tr><th>Employee</th><th>Present</th><th>Absent</th></tr></thead>
              <tbody>
                {data.byEmployee?.map((e) => (
                  <tr key={e.employee_code}>
                    <td>{e.employee_name}</td>
                    <td>{e.present}</td>
                    <td>{e.absent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'salary' && (
            <>
              <p style={{ marginBottom: '1rem' }}>
                Total disbursed: <strong>{Number(data.totals?.total_disbursed || 0).toLocaleString()} RWF</strong>
                {' '}| Paid: <strong>{Number(data.totals?.total_paid || 0).toLocaleString()} RWF</strong>
              </p>
              <table>
                <thead><tr><th>Employee</th><th>Period</th><th>Net</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  {data.payments?.map((p) => (
                    <tr key={p.salary_id}>
                      <td>{p.employee_name}</td>
                      <td>{p.pay_period_start?.slice(0,10)} — {p.pay_period_end?.slice(0,10)}</td>
                      <td>{Number(p.net_salary).toLocaleString()}</td>
                      <td><span className={`badge badge-${p.status}`}>{p.status}</span></td>
                      <td>{p.payment_date?.slice(0,10)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      )}
    </div>
  );
}
