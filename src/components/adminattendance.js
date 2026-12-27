import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import noteContext from '../context/noteContext';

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
      const response = await fetch(`http://${state.backend}:${state.port}/api/ad/allattendance${qs}`, {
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
      setError('Cannot connect to backend server (port 5000).');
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

  return (
    <div className="one two fourth justify-content-center calcby">
      <div className="relative flex flex-col min-w-0 break-words bg-white shadow-soft-xl rounded-2xl bg-clip-border h100 p-4">
        <div className="relative overflow-x-auto sm:rounded-lg">
          <div className="reloadhistorydiv" style={{ flexWrap: 'wrap', gap: 12 }}>
            <p>Attendance Records ({records.length})</p>
            <div className="sbTnsdiv" style={{ alignItems: 'center', gap: 8 }}>
              <input
                type="date"
                value={selectedDate}
                onChange={handleDateChange}
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg p-2"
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
                className="text-black bg-gray-100 hover:bg-gray-200 font-medium rounded-lg text-sm p-2.5 text-center inline-flex items-center"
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

          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3">Room</th>
                <th scope="col" className="px-6 py-3">Student</th>
                <th scope="col" className="px-6 py-3">Status</th>
                <th scope="col" className="px-6 py-3">Date &amp; Time</th>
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
                  <tr key={r._id} className="bg-white border-b">
                    <th scope="row" className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                      Room {r.room_no}
                    </th>
                    <td className="px-6 py-4" style={{ fontWeight: 600, color: '#0f172a' }}>{r.name}</td>
                    <td className="px-6 py-4">
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '4px 12px',
                          borderRadius: '999px',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          background: r.status === 'Present' ? '#d1fae5' : '#fee2e2',
                          color: r.status === 'Present' ? '#065f46' : '#991b1b'
                        }}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {r.date ? new Date(r.date).toLocaleString('en-IN') : '-'}
                    </td>
                    <td className="px-6 py-4">{r.location || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
