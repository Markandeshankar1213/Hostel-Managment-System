import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import noteContext from '../context/noteContext';

const CATEGORY_STYLES = {
  Urgent: { bg: '#fee2e2', color: '#991b1b', border: '#ef4444' },
  Mess: { bg: '#fef3c7', color: '#92400e', border: '#f59e0b' },
  Event: { bg: '#eef2ff', color: '#3730a3', border: '#4f46e5' },
  Maintenance: { bg: '#e0f2fe', color: '#075985', border: '#0ea5e9' },
  General: { bg: '#f1f5f9', color: '#334155', border: '#64748b' },
};

const CATEGORIES = ['General', 'Urgent', 'Mess', 'Event', 'Maintenance'];

export const Adminannouncements = () => {
  const { state, dispatch } = useContext(noteContext);
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://${state.backend}:${state.port}/api/an/all`);
      const json = await response.json();
      if (json.response && Array.isArray(json.announcements)) {
        setAnnouncements(json.announcements);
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
      fetchAnnouncements();
    } else {
      navigate('/signin');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });
    setSubmitting(true);
    try {
      const response = await fetch(`http://${state.backend}:${state.port}/api/an/new`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('admintoken'),
        },
        body: JSON.stringify({ title, category, message }),
      });
      const json = await response.json();
      if (json.response) {
        setStatusMsg({ type: 'success', text: json.message || 'Announcement posted!' });
        setTitle('');
        setCategory('General');
        setMessage('');
        fetchAnnouncements();
      } else {
        setStatusMsg({ type: 'error', text: json.message || 'Failed to post announcement.' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Cannot connect to backend server (port 5000).' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setStatusMsg({ type: '', text: '' });
    try {
      const response = await fetch(`http://${state.backend}:${state.port}/api/an/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('admintoken'),
        },
      });
      const json = await response.json();
      if (json.response) {
        setAnnouncements((prev) => prev.filter((item) => item._id !== id));
        setStatusMsg({ type: 'success', text: 'Announcement deleted.' });
      } else {
        setStatusMsg({ type: 'error', text: json.message || 'Failed to delete.' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Cannot connect to backend server (port 5000).' });
    }
  };

  return (
    <div className="one two fourth justify-content-center calcby" style={{ flexDirection: 'column', gap: 24 }}>
      {/* Post New Announcement Card */}
      <div className="relative flex flex-col min-w-0 break-words bg-white shadow-soft-xl rounded-2xl bg-clip-border p-4" style={{ padding: 28 }}>
        <div className="reloadhistorydiv">
          <div>
            <p style={{ margin: 0, fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>
              Post New Announcement
            </p>
            <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: 2 }}>
              This will appear live on every student&apos;s Dashboard
            </div>
          </div>
        </div>

        {statusMsg.text && (
          <div
            role="alert"
            style={{
              padding: '12px 14px',
              borderRadius: 12,
              fontSize: '0.88rem',
              marginBottom: 16,
              background: statusMsg.type === 'success' ? '#d1fae5' : '#fee2e2',
              color: statusMsg.type === 'success' ? '#065f46' : '#991b1b',
            }}
          >
            {statusMsg.text}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            <div className="auth-field">
              <label htmlFor="ann-title">Title</label>
              <input
                id="ann-title"
                type="text"
                placeholder="e.g. Mess Timing Change"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                minLength={3}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="ann-category">Category</label>
              <select
                id="ann-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  border: '1.5px solid #cbd5e1',
                  borderRadius: 12,
                  background: '#f8fafc',
                  color: '#0f172a',
                  fontSize: '0.94rem',
                }}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="ann-message">Announcement Message</label>
            <textarea
              id="ann-message"
              rows="4"
              placeholder="Write clear details for students (date, time, venue, instructions)..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              minLength={5}
              required
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '12px 14px',
                border: '1.5px solid #cbd5e1',
                borderRadius: 12,
                background: '#f8fafc',
                color: '#0f172a',
                fontSize: '0.94rem',
                resize: 'vertical',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              className="auth-btn"
              disabled={submitting}
              style={{ width: 'auto', padding: '11px 28px', marginTop: 0 }}
            >
              {submitting ? 'Publishing...' : 'Publish Announcement'}
            </button>
          </div>
        </form>
      </div>

      {/* Published Announcements List */}
      <div className="relative flex flex-col min-w-0 break-words bg-white shadow-soft-xl rounded-2xl bg-clip-border p-4" style={{ padding: 28 }}>
        <div className="reloadhistorydiv">
          <p>Published Announcements ({announcements.length})</p>
          <div className="sbTnsdiv">
            <button
              type="button"
              className="text-black bg-gray-100 hover:bg-gray-200 font-medium rounded-lg text-sm p-2.5 text-center inline-flex items-center"
              onClick={fetchAnnouncements}
              title="Refresh announcements"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
                <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z" />
              </svg>
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '24px 0', textAlign: 'center', color: '#64748b' }}>Loading announcements...</div>
        ) : announcements.length === 0 ? (
          <div style={{ padding: '24px 0', textAlign: 'center', color: '#64748b' }}>
            No announcements posted yet. Use the form above to publish your first one!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {announcements.map((a) => {
              const style = CATEGORY_STYLES[a.category] || CATEGORY_STYLES.General;
              return (
                <div
                  key={a._id}
                  style={{
                    background: '#f8fafc',
                    border: '1px solid rgba(15, 23, 42, 0.08)',
                    borderLeft: `4px solid ${style.border}`,
                    borderRadius: 14,
                    padding: '16px 18px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 16,
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                      <span style={{ fontWeight: 700, fontSize: '1rem', color: '#0f172a' }}>{a.title}</span>
                      <span
                        style={{
                          padding: '2px 10px',
                          borderRadius: '999px',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          background: style.bg,
                          color: style.color,
                        }}
                      >
                        {a.category}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 6px 0', color: '#475569', fontSize: '0.9rem', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>
                      {a.message}
                    </p>
                    <small style={{ color: '#94a3b8', fontSize: '0.76rem' }}>
                      {a.date ? new Date(a.date).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : ''}
                    </small>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(a._id)}
                    style={{
                      background: '#fef2f2',
                      color: '#dc2626',
                      border: '1px solid rgba(220, 38, 38, 0.2)',
                      borderRadius: 10,
                      padding: '6px 12px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    Delete
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
