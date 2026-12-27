import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import noteContext from '../context/noteContext';

const formatINR = (val) => `₹${Number(val || 0).toLocaleString('en-IN')}`;

export const Adminmess = () => {
  const { state, dispatch } = useContext(noteContext);
  const navigate = useNavigate();
  const [bills, setBills] = useState([]);
  const [summary, setSummary] = useState({ totalBilled: 0, totalUsed: 0, totalLeft: 0, activeCount: 0 });
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ total: 0, used: 0, last: 0, status: 'Active' });
  const [saving, setSaving] = useState(false);

  const fetchBills = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://${state.backend}:${state.port}/api/m/all`, {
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
      setStatusMsg({ type: 'error', text: 'Cannot connect to backend server (port 5000).' });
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

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = async (userId) => {
    setSaving(true);
    setStatusMsg({ type: '', text: '' });
    try {
      const response = await fetch(`http://${state.backend}:${state.port}/api/m/update`, {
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
      setStatusMsg({ type: 'error', text: 'Cannot connect to backend server (port 5000).' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="one two fourth justify-content-center calcby" style={{ flexDirection: 'column', gap: 20 }}>
      {/* KPI Summary Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, width: '100%' }}>
        {[
          { label: 'Total Billed', value: formatINR(summary.totalBilled), accent: '#4f46e5' },
          { label: 'Total Used', value: formatINR(summary.totalUsed), accent: '#0ea5e9' },
          { label: 'Total Remaining', value: formatINR(summary.totalLeft), accent: '#10b981' },
          { label: 'Active Mess Accounts', value: summary.activeCount, accent: '#f59e0b' },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white shadow-soft-xl rounded-2xl"
            style={{ padding: '18px 20px', borderLeft: `4px solid ${card.accent}` }}
          >
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {card.label}
            </div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0f172a', marginTop: 4, fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Students Mess Bill Table */}
      <div className="relative flex flex-col min-w-0 break-words bg-white shadow-soft-xl rounded-2xl bg-clip-border p-4" style={{ width: '100%' }}>
        <div className="relative overflow-x-auto sm:rounded-lg">
          <div className="reloadhistorydiv">
            <div>
              <p style={{ margin: 0 }}>Mess Bill Management ({bills.length})</p>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 2 }}>
                Click Edit on any student to update their total, used, last month bill, or status
              </div>
            </div>
            <div className="sbTnsdiv">
              <button
                type="button"
                className="text-black bg-gray-100 hover:bg-gray-200 font-medium rounded-lg text-sm p-2.5 text-center inline-flex items-center"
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
                borderRadius: 12,
                fontSize: '0.88rem',
                marginBottom: 14,
                background: statusMsg.type === 'success' ? '#d1fae5' : '#fee2e2',
                color: statusMsg.type === 'success' ? '#065f46' : '#991b1b',
              }}
            >
              {statusMsg.text}
            </div>
          )}

          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3">Room</th>
                <th scope="col" className="px-6 py-3">Student</th>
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
              ) : bills.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-8 text-center">No allocated students found.</td>
                </tr>
              ) : (
                bills.map((b) => {
                  const isEditing = editingId === String(b.user);
                  const inputStyle = {
                    width: 90,
                    padding: '6px 8px',
                    borderRadius: 8,
                    border: '1.5px solid #cbd5e1',
                    background: '#fff',
                    color: '#0f172a',
                    fontSize: '0.85rem',
                  };
                  return (
                    <tr key={String(b.user)} className="bg-white border-b">
                      <th scope="row" className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                        Room {b.room}
                      </th>
                      <td className="px-6 py-4" style={{ fontWeight: 600, color: '#0f172a' }}>{b.name}</td>
                      <td className="px-6 py-4">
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
                      <td className="px-6 py-4">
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
                      <td className="px-6 py-4">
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
                      <td className="px-6 py-4" style={{ fontWeight: 700, color: '#047857' }}>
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
                            style={{
                              display: 'inline-block',
                              padding: '4px 12px',
                              borderRadius: '999px',
                              fontSize: '0.76rem',
                              fontWeight: 600,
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
                              className="pview"
                              disabled={saving}
                              style={{ background: '#4f46e5', color: '#fff' }}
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
                                border: 'none',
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
  );
};
