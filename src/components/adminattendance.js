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

const formatISTDateTime = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(d);
};

const isValidCoords = (loc) => {
  if (!loc || typeof loc !== 'string') return false;
  const parts = loc.split(',').map((s) => Number(s.trim()));
  return parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1]);
};

export const Adminattendance = () => {
  const { state, dispatch } = useContext(noteContext);
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAttendance = async (dateValue = selectedDate) => {
    setLoading(true);
    setError('');
    try {
      const qs = dateValue ? `?date=${encodeURIComponent(dateValue)}` : '';
      const response = await fetch(`${state.apiBase}/api/ad/allattendance${qs}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('admintoken')
        }
      });
      const json = await response.json();
      if (json.response && Array.isArray(json.records)) {
        setRecords(json.records);
      } else {
        setError(json.message || 'Unable to load attendance records.');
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
      fetchAttendance('');
    } else {
      navigate('/signin');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDateChange = (e) => {
    const val = e.target.value;
    setSelectedDate(val);
    fetchAttendance(val);
  };

  const presentCount = records.filter((r) => r.status === 'Present').length;

  return (
    <div className="admin-page-wrap">
      <div className="exec-topbar">
        <div>
          <div className="exec-topbar-eyebrow">Amarkantak Boys Hostel</div>
          <h1 className="exec-topbar-title">Attendance Logs</h1>
          <p className="exec-topbar-sub">Monitor resident attendance verification history in IST</p>
        </div>
        <div className="exec-topbar-right">
          <span className="exec-status-badge">
            <span className="exec-status-dot"></span>
            {presentCount} Present
          </span>
        </div>
      </div>

      <div className="admin-content-area">
        <div className="admin-card">
          <div className="reloadhistorydiv" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <p>Records ({records.length})</p>
              <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 2 }}>
                {selectedDate ? `Filtered for ${selectedDate}` : 'Showing all recent records'}
              </div>
            </div>
            <div className="sbTnsdiv" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <input
                type="date"
                value={selectedDate}
                onChange={handleDateChange}
                className="admin-search-input"
                style={{ minWidth: 165 }}
                aria-label="Filter by date"
              />
              {selectedDate && (
                <button
                  type="button"
                  className="pview"
                  onClick={() => {
                    setSelectedDate('');
                    fetchAttendance('');
                  }}
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                className="font-medium rounded-lg text-sm p-2.5 text-center inline-flex items-center"
                onClick={() => fetchAttendance(selectedDate)}
                title="Refresh attendance"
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
                  <th scope="col" className="px-6 py-3">Status</th>
                  <th scope="col" className="px-6 py-3">Date &amp; Time (IST)</th>
                  <th scope="col" className="px-6 py-3">Location</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center">Loading attendance...</td>
                  </tr>
                ) : records.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center">No attendance records found.</td>
                  </tr>
                ) : (
                  records.map((r) => (
                    <tr key={r._id}>
                      <th scope="row" className="px-6 py-4 whitespace-nowrap tabular-nums" style={{ fontWeight: 700, color: '#0f1d2e' }}>
                        Room {r.room_no}
                      </th>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span className="student-initials">{getInitials(r.name)}</span>
                          <span style={{ fontWeight: 600, color: '#0f1d2e' }}>{r.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className="admin-badge"
                          style={{
                            background: r.status === 'Present' ? '#d1fae5' : '#fee2e2',
                            color: r.status === 'Present' ? '#065f46' : '#991b1b',
                          }}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap tabular-nums">
                        {formatISTDateTime(r.date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {isValidCoords(r.location) ? (
                          <a
                            href={`https://www.google.com/maps?q=${encodeURIComponent(r.location)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="pview"
                            style={{ textDecoration: 'none', display: 'inline-block' }}
                          >
                            View Map
                          </a>
                        ) : (
                          r.location || '—'
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
