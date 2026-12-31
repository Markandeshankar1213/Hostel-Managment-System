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

export const Adminfeedback = () => {
  const { state, dispatch } = useContext(noteContext);
  const navigate = useNavigate();
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchFeedbacks = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${state.apiBase}/api/f/feedback`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('admintoken')
        }
      });
      const json = await response.json();
      if (json.response && Array.isArray(json.feedbacks)) {
        setFeedbacks([...json.feedbacks].reverse());
      } else {
        setError(json.message || 'Unable to load feedback.');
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
      fetchFeedbacks();
    } else {
      navigate('/signin');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="admin-page-wrap">
      <div className="exec-topbar">
        <div>
          <div className="exec-topbar-eyebrow">Amarkantak Boys Hostel</div>
          <h1 className="exec-topbar-title">Resident Feedback</h1>
          <p className="exec-topbar-sub">Review suggestions and experience reports submitted by students</p>
        </div>
        <div className="exec-topbar-right">
          <span className="exec-status-badge">
            <span className="exec-status-dot"></span>
            {feedbacks.length} Entries
          </span>
        </div>
      </div>

      <div className="admin-content-area">
        <div className="admin-card">
          <div className="reloadhistorydiv" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <p>Student Feedback ({feedbacks.length})</p>
            <button
              type="button"
              className="font-medium rounded-lg text-sm p-2.5 text-center inline-flex items-center"
              onClick={fetchFeedbacks}
              title="Refresh feedback"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
                <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z" />
              </svg>
            </button>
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
                  <th scope="col" className="px-6 py-3">Resident</th>
                  <th scope="col" className="px-6 py-3">Email</th>
                  <th scope="col" className="px-6 py-3">Subject</th>
                  <th scope="col" className="px-6 py-3">Message</th>
                  <th scope="col" className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center">Loading feedback...</td>
                  </tr>
                ) : feedbacks.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center">No feedback submitted yet.</td>
                  </tr>
                ) : (
                  feedbacks.map((f) => (
                    <tr key={f._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span className="student-initials">{getInitials(f.name)}</span>
                          <span style={{ fontWeight: 600, color: '#0f1d2e' }}>{f.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">{f.email}</td>
                      <td className="px-6 py-4" style={{ fontWeight: 600, color: '#334155', minWidth: 140 }}>{f.title}</td>
                      <td className="px-6 py-4" style={{ minWidth: 200, maxWidth: 360, lineHeight: 1.5 }}>{f.message}</td>
                      <td className="px-6 py-4 whitespace-nowrap tabular-nums">
                        {formatISTDate(f.date)}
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
