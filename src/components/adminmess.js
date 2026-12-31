import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import noteContext from '../context/noteContext';

const formatINR = (val) => `₹${Number(val || 0).toLocaleString('en-IN')}`;

const getInitials = (name) =>
  (name || 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

export const Adminmess = () => {
  const { state, dispatch } = useContext(noteContext);
  const navigate = useNavigate();
  const [bills, setBills] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [summary, setSummary] = useState({ totalBilled: 0, totalUsed: 0, totalLeft: 0, activeCount: 0 });
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ total: 0, used: 0, last: 0, status: 'Active' });
  const [saving, setSaving] = useState(false);

  const fetchBills = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${state.apiBase}/api/m/all`, {
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('admintoken'),
        },
      });
      const json = await response.json();
      if (json.response && Array.isArray(json.bills)) {
        setBills(json.bills);
        setSummary(json.summary || { totalBilled: 0, totalUsed: 0, totalLeft: 0, activeCount: 0 });
      } else {
        setStatusMsg({ type: 'error', text: json.message || 'Unable to load mess bills.' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Cannot connect to server. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    dispatch({ type: 'UPDATE_VALUE', payload: false });
    dispatch({ type: 'UPDATE_AVALUE', payload: true });
    if (localStorage.getItem('admintoken')) {
      fetchBills();
    } else {
      navigate('/signin');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startEdit = (row) => {
    setStatusMsg({ type: '', text: '' });
    setEditingId(String(row.user));
    setDraft({
      total: row.total,
      used: row.used,
      last: row.last,
      status: row.status || 'Active',
    });
  };

  const cancelEdit = () => setEditingId(null);

  const saveEdit = async (userId) => {
    setSaving(true);
    setStatusMsg({ type: '', text: '' });
    try {
      const response = await fetch(`${state.apiBase}/api/m/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('admintoken'),
        },
        body: JSON.stringify({
          userId,
          total: Number(draft.total),
          used: Number(draft.used),
          last: Number(draft.last),
          status: draft.status,
        }),
      });
      const json = await response.json();
      if (json.response) {
        setStatusMsg({ type: 'success', text: json.message || 'Mess bill updated.' });
        setEditingId(null);
        fetchBills();
      } else {
        setStatusMsg({ type: 'error', text: json.message || 'Failed to update mess bill.' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Cannot connect to server. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredBills = bills.filter((b) => {
    if (!q) return true;
    return (
      String(b.room || '').toLowerCase().includes(q) ||
      String(b.name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="admin-page-wrap">
      <div className="exec-topbar">
        <div>
          <div className="exec-topbar-eyebrow">Amarkantak Boys Hostel</div>
          <h1 className="exec-topbar-title">Mess Billing Manager</h1>
          <p className="exec-topbar-sub">Update student dining credits, monthly usage, and account status</p>
        </div>
        <div className="exec-topbar-right">
          <span className="exec-status-badge">
            <span className="exec-status-dot"></span>
            {summary.activeCount} Active Accounts
          </span>
        </div>
      </div>

      <div className="admin-content-area">
        {/* KPI Summary Row */}
        <div className="admin-kpi-grid">
          <div className="admin-kpi-card" style={{ borderLeftColor: '#0f766e' }}>
            <div className="admin-kpi-label">Total Billed</div>
            <div className="admin-kpi-value">{formatINR(summary.totalBilled)}</div>
          </div>
          <div className="admin-kpi-card" style={{ borderLeftColor: '#d97706' }}>
            <div className="admin-kpi-label">Total Used</div>
            <div className="admin-kpi-value">{formatINR(summary.totalUsed)}</div>
          </div>
          <div className="admin-kpi-card" style={{ borderLeftColor: '#059669' }}>
            <div className="admin-kpi-label">Remaining</div>
            <div className="admin-kpi-value">{formatINR(summary.totalLeft)}</div>
          </div>
          <div className="admin-kpi-card" style={{ borderLeftColor: '#1e3a5f' }}>
            <div className="admin-kpi-label">Active Accounts</div>
            <div className="admin-kpi-value">{summary.activeCount}</div>
          </div>
        </div>

        {/* Students Mess Bill Table */}
        <div className="admin-card">
          <div className="reloadhistorydiv" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <p>Mess Bill Management ({filteredBills.length})</p>
              <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 2 }}>
                Click Edit on any row to update total, used, last month bill, or status
              </div>
            </div>
            <div className="sbTnsdiv" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <input
                type="text"
                className="admin-search-input"
                placeholder="Search room or student..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="button"
                className="font-medium rounded-lg text-sm p-2.5 text-center inline-flex items-center"
                onClick={fetchBills}
                title="Refresh mess bills"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
                  <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z" />
                </svg>
              </button>
            </div>
          </div>

          {statusMsg.text && (
            <div
              role="alert"
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                fontSize: '0.88rem',
                fontWeight: 600,
                marginBottom: 14,
                background: statusMsg.type === 'success' ? '#d1fae5' : '#fee2e2',
                color: statusMsg.type === 'success' ? '#065f46' : '#991b1b',
              }}
            >
              {statusMsg.text}
            </div>
          )}

          <div className="relative overflow-x-auto sm:rounded-lg">
            <table className="w-full text-sm text-left text-gray-500">
              <thead className="text-xs uppercase">
                <tr>
                  <th scope="col" className="px-6 py-3">Room</th>
                  <th scope="col" className="px-6 py-3">Resident</th>
                  <th scope="col" className="px-6 py-3">Last Month</th>
                  <th scope="col" className="px-6 py-3">Used</th>
                  <th scope="col" className="px-6 py-3">Total</th>
                  <th scope="col" className="px-6 py-3">Left</th>
                  <th scope="col" className="px-6 py-3">Status</th>
                  <th scope="col" className="px-6 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-8 text-center">Loading mess bills...</td>
                  </tr>
                ) : filteredBills.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-8 text-center">
                      {q ? 'No students match your search.' : 'No allocated students found.'}
                    </td>
                  </tr>
                ) : (
                  filteredBills.map((b) => {
                    const isEditing = editingId === String(b.user);
                    const inputStyle = {
                      width: 92,
                      padding: '6px 8px',
                      borderRadius: 8,
                      border: '1.5px solid #cbd5e1',
                      background: '#fff',
                      color: '#0f1d2e',
                      fontSize: '0.85rem',
                    };
                    return (
                      <tr key={String(b.user)}>
                        <th scope="row" className="px-6 py-4 whitespace-nowrap tabular-nums" style={{ fontWeight: 700, color: '#0f1d2e' }}>
                          Room {b.room}
                        </th>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span className="student-initials">{getInitials(b.name)}</span>
                            <span style={{ fontWeight: 600, color: '#0f1d2e' }}>{b.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              min="0"
                              style={inputStyle}
                              value={draft.last}
                              onChange={(e) => setDraft({ ...draft, last: e.target.value })}
                            />
                          ) : (
                            formatINR(b.last)
                          )}
                        </td>
                        <td className="px-6 py-4 tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              min="0"
                              style={inputStyle}
                              value={draft.used}
                              onChange={(e) => setDraft({ ...draft, used: e.target.value })}
                            />
                          ) : (
                            formatINR(b.used)
                          )}
                        </td>
                        <td className="px-6 py-4 tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              min="0"
                              style={inputStyle}
                              value={draft.total}
                              onChange={(e) => setDraft({ ...draft, total: e.target.value })}
                            />
                          ) : (
                            formatINR(b.total)
                          )}
                        </td>
                        <td className="px-6 py-4 tabular-nums" style={{ fontWeight: 700, color: '#059669' }}>
                          {isEditing
                            ? formatINR(Math.max(0, Number(draft.total || 0) - Number(draft.used || 0)))
                            : formatINR(b.left)}
                        </td>
                        <td className="px-6 py-4">
                          {isEditing ? (
                            <select
                              style={{ ...inputStyle, width: 96 }}
                              value={draft.status}
                              onChange={(e) => setDraft({ ...draft, status: e.target.value })}
                            >
                              <option value="Active">Active</option>
                              <option value="Paused">Paused</option>
                            </select>
                          ) : (
                            <span
                              className="admin-badge"
                              style={{
                                background: b.status === 'Active' ? '#d1fae5' : '#fef3c7',
                                color: b.status === 'Active' ? '#065f46' : '#92400e',
                              }}
                            >
                              {b.status}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {isEditing ? (
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                type="button"
                                className="admin-btn-teal"
                                disabled={saving}
                                onClick={() => saveEdit(b.user)}
                              >
                                {saving ? '...' : 'Save'}
                              </button>
                              <button
                                type="button"
                                onClick={cancelEdit}
                                style={{
                                  padding: '6px 10px',
                                  borderRadius: 8,
                                  background: '#f1f5f9',
                                  color: '#475569',
                                  fontSize: '0.8rem',
                                  fontWeight: 600,
                                  border: '1px solid #e2e8f0',
                                  cursor: 'pointer',
                                }}
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button type="button" className="pview" onClick={() => startEdit(b)}>
                              Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
