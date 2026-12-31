import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import noteContext from '../context/noteContext';

const getInitials = (name) =>
  (name || 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

const formatISTDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const Admincomplains = () => {
  const { state, dispatch } = useContext(noteContext);
  const navigate = useNavigate();
  const [complains, setComplains] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchComplains = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${state.apiBase}/api/ad/allcomplains`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('admintoken')
        }
      });
      const json = await response.json();
      if (json.response && Array.isArray(json.allcomps)) {
        setComplains(json.allcomps);
      } else {
        setError(json.message || 'Unable to load complaints.');
      }
    } catch (err) {
      setError('Cannot connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    dispatch({ type: 'UPDATE_VALUE', payload: false });
    dispatch({ type: 'UPDATE_AVALUE', payload: true });
    if (localStorage.getItem('admintoken')) {
      fetchComplains();
    } else {
      navigate('/signin');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const q = searchQuery.trim().toLowerCase();
  const filtered = complains.filter((c) => {
    if (!q) return true;
    return (
      String(c.room_no || '').toLowerCase().includes(q) ||
      String(c.name || '').toLowerCase().includes(q) ||
      String(c.catagory || '').toLowerCase().includes(q) ||
      String(c.description || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="admin-page-wrap">
      <div className="exec-topbar">
        <div>
          <div className="exec-topbar-eyebrow">Amarkantak Boys Hostel</div>
          <h1 className="exec-topbar-title">Complaints Desk</h1>
          <p className="exec-topbar-sub">Track pending maintenance, room, and hostel issues raised by residents</p>
        </div>
        <div className="exec-topbar-right">
          <span className="exec-status-badge badge-pending">
            <span className="exec-status-dot"></span>
            {complains.length} Pending
          </span>
        </div>
      </div>

      <div className="admin-content-area">
        <div className="admin-card">
          <div className="reloadhistorydiv" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <p>Pending Complaints ({filtered.length})</p>
              <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 2 }}>
                Showing {filtered.length} of {complains.length} records
              </div>
            </div>
            <div className="sbTnsdiv" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <input
                type="text"
                className="admin-search-input"
                placeholder="Search room, name, category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="button"
                className="font-medium rounded-lg text-sm p-2.5 text-center inline-flex items-center"
                onClick={fetchComplains}
                title="Refresh complaints"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
                  <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z" />
                </svg>
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 mb-4 text-sm text-red-800 rounded-lg bg-red-50" role="alert">
              {error}
            </div>
          )}

          <div className="relative overflow-x-auto sm:rounded-lg">
            <table className="w-full text-sm text-left text-gray-500">
              <thead className="text-xs uppercase">
                <tr>
                  <th scope="col" className="px-6 py-3">Room</th>
                  <th scope="col" className="px-6 py-3">Resident</th>
                  <th scope="col" className="px-6 py-3">Category</th>
                  <th scope="col" className="px-6 py-3">Description</th>
                  <th scope="col" className="px-6 py-3">Status</th>
                  <th scope="col" className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center">Loading complaints...</td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center">
                      {q ? 'No complaints match your search.' : 'No pending complaints. All clear!'}
                    </td>
                  </tr>
                ) : (
                  filtered.map((c) => {
                    const isSolved = String(c.status || '').toLowerCase() !== 'pending';
                    return (
                      <tr key={c._id}>
                        <th scope="row" className="px-6 py-4 whitespace-nowrap tabular-nums" style={{ fontWeight: 700, color: '#0f1d2e' }}>
                          Room {c.room_no}
                        </th>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span className="student-initials">{getInitials(c.name)}</span>
                            <span style={{ fontWeight: 600, color: '#0f1d2e' }}>{c.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap" style={{ fontWeight: 600, color: '#334155' }}>
                          {c.catagory || 'General'}
                        </td>
                        <td className="px-6 py-4" style={{ minWidth: 200, maxWidth: 340, lineHeight: 1.5 }}>
                          {c.description}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className="admin-badge"
                            style={{
                              background: isSolved ? '#d1fae5' : '#fef3c7',
                              color: isSolved ? '#065f46' : '#92400e',
                            }}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap tabular-nums">
                          {formatISTDate(c.date)}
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
