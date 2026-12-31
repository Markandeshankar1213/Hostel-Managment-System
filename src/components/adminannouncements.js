import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import noteContext from '../context/noteContext';

const CATEGORY_STYLES = {
  Urgent: { bg: '#fee2e2', color: '#991b1b', border: '#ef4444' },
  Mess: { bg: '#fef3c7', color: '#92400e', border: '#f59e0b' },
  Event: { bg: '#f0fdfa', color: '#0f766e', border: '#0f766e' },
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
      const response = await fetch(`${state.apiBase}/api/an/all`);
      const json = await response.json();
      if (json.response && Array.isArray(json.announcements)) {
        setAnnouncements(json.announcements);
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
      const response = await fetch(`${state.apiBase}/api/an/new`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('admintoken'),
        },
        body: JSON.stringify({ title, category, message }),
      });
      const json = await response.json();
      if (json.response) {
        setStatusMsg({ type: 'success', text: json.message || 'Announcement published!' });
        setTitle('');
        setCategory('General');
        setMessage('');
        fetchAnnouncements();
      } else {
        setStatusMsg({ type: 'error', text: json.message || 'Failed to post announcement.' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Cannot connect to server. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    setStatusMsg({ type: '', text: '' });
    try {
      const response = await fetch(`${state.apiBase}/api/an/${id}`, {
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
      setStatusMsg({ type: 'error', text: 'Cannot connect to server. Please try again.' });
    }
  };

  return (
    <div className="admin-page-wrap">
      <div className="exec-topbar">
        <div>
          <div className="exec-topbar-eyebrow">Amarkantak Boys Hostel</div>
          <h1 className="exec-topbar-title">Hostel Announcements</h1>
          <p className="exec-topbar-sub">Publish notices and circulars directly to every resident dashboard</p>
        </div>
        <div className="exec-topbar-right">
          <span className="exec-status-badge">
            <span className="exec-status-dot"></span>
            {announcements.length} Live Notices
          </span>
        </div>
      </div>

      <div className="admin-content-area">
        {/* Post New Announcement Card */}
        <div className="admin-card">
          <div className="reloadhistorydiv">
            <div>
              <p>Post New Announcement</p>
              <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 2 }}>
                Visible immediately on all student dashboards
              </div>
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
                marginBottom: 16,
                background: statusMsg.type === 'success' ? '#d1fae5' : '#fee2e2',
                color: statusMsg.type === 'success' ? '#065f46' : '#991b1b',
              }}
            >
              {statusMsg.text}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 15 }}>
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
                    border: '1.5px solid #d5dce3',
                    borderRadius: 10,
                    background: '#ffffff',
                    color: '#0f1d2e',
                    fontSize: '0.92rem',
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
                  border: '1.5px solid #d5dce3',
                  borderRadius: 10,
                  background: '#ffffff',
                  color: '#0f1d2e',
                  fontSize: '0.92rem',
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
        <div className="admin-card">
          <div className="reloadhistorydiv" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <p>Published Announcements ({announcements.length})</p>
            <button
              type="button"
              className="font-medium rounded-lg text-sm p-2.5 text-center inline-flex items-center"
              onClick={fetchAnnouncements}
              title="Refresh announcements"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
                <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z" />
              </svg>
            </button>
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
                    className="admin-ann-item"
                    style={{ borderLeftColor: style.border }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                        <span style={{ fontWeight: 700, fontSize: '0.98rem', color: '#0f1d2e' }}>{a.title}</span>
                        <span className="admin-badge" style={{ background: style.bg, color: style.color }}>
                          {a.category}
                        </span>
                      </div>
                      <p style={{ margin: '0 0 6px 0', color: '#475569', fontSize: '0.88rem', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>
                        {a.message}
                      </p>
                      <small style={{ color: '#94a3b8', fontSize: '0.75rem' }}>
                        {a.date ? new Date(a.date).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : ''}
                      </small>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(a._id)}
                      style={{
                        background: '#fef2f2',
                        color: '#dc2626',
                        border: '1px solid rgba(220, 38, 38, 0.22)',
                        borderRadius: 9,
                        padding: '6px 13px',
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
    </div>
  );
};
