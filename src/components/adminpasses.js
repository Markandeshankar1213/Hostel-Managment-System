import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import noteContext from '../context/noteContext';

const formatIST = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(d);
};

const getInitials = (name) =>
  (name || 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

export const Adminpasses = () => {
  const { state, dispatch } = useContext(noteContext);
  const navigate = useNavigate();

  const [passes, setPasses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('out');
  const [manualId, setManualId] = useState('');
  const [scanning, setScanning] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [busyId, setBusyId] = useState('');
  const [copiedId, setCopiedId] = useState('');

  const scannerRef = useRef(null);
  const scanLockRef = useRef(false);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const dothis = () => {
    dispatch({ type: 'UPDATE_VALUE', payload: false });
    dispatch({ type: 'UPDATE_AVALUE', payload: true });
  };

  const gethistory = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${state.apiBase}/api/ad/getallpasses`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('admintoken'),
        },
      });
      const json = await response.json();
      if (json.response && Array.isArray(json.allpasses)) {
        setPasses(json.allpasses);
      } else {
        setStatusMsg({ type: 'error', text: json.message || 'Unable to load gate passes.' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Cannot connect to server. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        await scannerRef.current.clear();
      } catch (err) {
        // Already stopped
      }
      scannerRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => {
    if (localStorage.getItem('admintoken')) {
      dothis();
      gethistory();
    } else {
      dothis();
      navigate('/signin');
    }
    return () => {
      stopScanner();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updatePassTime = async (tokenId, actionType) => {
    const cleanId = String(tokenId || '').trim();
    if (!cleanId) {
      setStatusMsg({ type: 'error', text: 'Please enter or scan a valid Gate Pass Token ID.' });
      return;
    }

    const endpoint = actionType === 'in' ? '/api/ud/updateintime' : '/api/ud/updateouttime';
    const nowISO = new Date().toISOString();
    const payload = actionType === 'in' ? { t_id: cleanId, in_time: nowISO } : { t_id: cleanId, out_time: nowISO };

    setBusyId(cleanId);
    setStatusMsg({ type: '', text: '' });
    try {
      const response = await fetch(`${state.apiBase}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('admintoken'),
        },
        body: JSON.stringify(payload),
      });
      const json = await response.json();
      if (json.response) {
        const who = json.studentName ? `${json.studentName} (Room ${json.room_no}) — ` : '';
        setStatusMsg({ type: 'success', text: `${who}${json.message}` });
        setManualId('');
        gethistory();
      } else {
        setStatusMsg({ type: 'error', text: json.message || 'Unable to update gate pass.' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Cannot connect to server. Please try again.' });
    } finally {
      setBusyId('');
    }
  };

  const startScanner = async () => {
    setStatusMsg({ type: '', text: '' });
    if (scannerRef.current) return;
    try {
      const scanner = new Html5Qrcode('admin-qr-reader');
      scannerRef.current = scanner;
      setScanning(true);
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async (decodedText) => {
          if (scanLockRef.current) return;
          scanLockRef.current = true;
          await stopScanner();
          await updatePassTime(decodedText, modeRef.current);
          setTimeout(() => {
            scanLockRef.current = false;
          }, 800);
        },
        () => {}
      );
    } catch (err) {
      setScanning(false);
      scannerRef.current = null;
      setStatusMsg({
        type: 'error',
        text: 'Camera unavailable or permission denied. Use Manual Token ID or table buttons below!',
      });
    }
  };

  const copyId = async (id) => {
    const val = String(id);
    try {
      await navigator.clipboard.writeText(val);
      setCopiedId(val);
      setTimeout(() => setCopiedId(''), 1600);
    } catch (err) {
      setManualId(val);
    }
  };

  const pendingCount = passes.filter((p) => !p.out_time && !p.in_time).length;
  const outCount = passes.filter((p) => p.out_time && !p.in_time).length;
  const returnedCount = passes.filter((p) => Boolean(p.in_time)).length;

  const q = searchQuery.trim().toLowerCase();
  const filteredPasses = passes.filter((p) => {
    if (!q) return true;
    return (
      String(p.room_no || '').toLowerCase().includes(q) ||
      String(p.name || '').toLowerCase().includes(q) ||
      String(p.Subject || '').toLowerCase().includes(q) ||
      String(p._id || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="admin-page-wrap">
      <div className="exec-topbar">
        <div>
          <div className="exec-topbar-eyebrow">Amarkantak Boys Hostel</div>
          <h1 className="exec-topbar-title">Gate Pass Control</h1>
          <p className="exec-topbar-sub">Scan QR tokens or record Out / In timings directly from the gate</p>
        </div>
        <div className="exec-topbar-right">
          <span className={`exec-status-badge ${outCount > 0 ? 'badge-pending' : ''}`}>
            <span className="exec-status-dot"></span>
            {outCount} Currently Out
          </span>
        </div>
      </div>

      <div className="admin-content-area">
        {/* Summary KPIs */}
        <div className="admin-kpi-grid">
          <div className="admin-kpi-card" style={{ borderLeftColor: '#d97706' }}>
            <div className="admin-kpi-label">Pending Out</div>
            <div className="admin-kpi-value">{pendingCount}</div>
          </div>
          <div className="admin-kpi-card" style={{ borderLeftColor: '#1e3a5f' }}>
            <div className="admin-kpi-label">Currently Out</div>
            <div className="admin-kpi-value">{outCount}</div>
          </div>
          <div className="admin-kpi-card" style={{ borderLeftColor: '#059669' }}>
            <div className="admin-kpi-label">Returned</div>
            <div className="admin-kpi-value">{returnedCount}</div>
          </div>
          <div className="admin-kpi-card" style={{ borderLeftColor: '#0f766e' }}>
            <div className="admin-kpi-label">Total Passes</div>
            <div className="admin-kpi-value">{passes.length}</div>
          </div>
        </div>

        {/* Status Banner */}
        {statusMsg.text && (
          <div
            role="alert"
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: 12,
              fontSize: '0.88rem',
              fontWeight: 600,
              background: statusMsg.type === 'success' ? '#d1fae5' : '#fee2e2',
              color: statusMsg.type === 'success' ? '#065f46' : '#991b1b',
            }}
          >
            {statusMsg.text}
          </div>
        )}

        {/* Scanner + Manual Entry Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18, width: '100%' }}>
          {/* QR Scanner Card */}
          <div className="admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
              <h5 style={{ margin: 0, fontWeight: 700, color: '#0f1d2e', fontSize: '1.02rem' }}>QR Gate Scanner</h5>
              <select
                id="whatsacn"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 9,
                  border: '1.5px solid #cbd5e1',
                  background: '#f8faf9',
                  fontWeight: 600,
                  fontSize: '0.83rem',
                  color: '#0f1d2e',
                }}
              >
                <option value="out">Scan for Out Time</option>
                <option value="in">Scan for In Time</option>
              </select>
            </div>

            <div
              id="admin-qr-reader"
              style={{
                width: '100%',
                minHeight: 200,
                borderRadius: 12,
                background: '#0f1d2e',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#94a3b8',
                fontSize: '0.84rem',
                padding: 12,
                textAlign: 'center',
              }}
            >
              {!scanning && 'Click Start Scanner to scan student QR code'}
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <button
                type="button"
                className="auth-btn"
                style={{ marginTop: 0, padding: '10px 16px' }}
                disabled={scanning}
                onClick={startScanner}
              >
                Start Scanner
              </button>
              <button
                type="button"
                onClick={stopScanner}
                disabled={!scanning}
                style={{
                  flex: 1,
                  borderRadius: 10,
                  border: '1px solid #cbd5e1',
                  background: scanning ? '#fef2f2' : '#f1f5f9',
                  color: scanning ? '#dc2626' : '#64748b',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: scanning ? 'pointer' : 'not-allowed',
                }}
              >
                Stop
              </button>
            </div>
          </div>

          {/* Manual Token Entry Card */}
          <div
            className="shadow-soft-xl rounded-2xl"
            style={{
              padding: 22,
              background: 'linear-gradient(155deg, #0f1d2e 0%, #182c44 100%)',
              color: '#fff',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <h5 style={{ margin: '0 0 6px 0', fontWeight: 700, fontSize: '1.02rem', color: '#fff' }}>
                Manual Out / In Entry
              </h5>
              <p style={{ margin: '0 0 18px 0', fontSize: '0.84rem', color: '#cbd5e1', lineHeight: 1.5 }}>
                Paste the Gate Pass ID (or click any row ID pill below to copy), then mark Out or In.
              </p>
              <label htmlFor="manual-token-id" style={{ fontSize: '0.76rem', fontWeight: 600, color: '#99f6e4', marginBottom: 6, display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Gate Pass Token ID
              </label>
              <input
                id="manual-token-id"
                type="text"
                placeholder="e.g. 674e2a8b1c9d0e1234567890"
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '11px 14px',
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.22)',
                  background: 'rgba(255,255,255,0.1)',
                  color: '#fff',
                  fontSize: '0.86rem',
                  fontFamily: 'monospace',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
              <button
                type="button"
                className="admin-btn-teal"
                disabled={Boolean(busyId)}
                onClick={() => updatePassTime(manualId, 'out')}
                style={{ flex: 1, padding: '11px 14px' }}
              >
                Mark Out
              </button>
              <button
                type="button"
                className="admin-btn-emerald"
                disabled={Boolean(busyId)}
                onClick={() => updatePassTime(manualId, 'in')}
                style={{ flex: 1, padding: '11px 14px' }}
              >
                Mark In
              </button>
            </div>
          </div>
        </div>

        {/* Recent Gate Passes Table */}
        <div className="admin-card">
          <div className="reloadhistorydiv" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <p>Recent Gate Passes ({filteredPasses.length})</p>
              <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 2 }}>
                Showing {filteredPasses.length} of {passes.length} records
              </div>
            </div>
            <div className="sbTnsdiv" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <input
                type="text"
                className="admin-search-input"
                placeholder="Search room, name, purpose..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="button"
                className="font-medium rounded-lg text-sm p-2.5 text-center inline-flex items-center"
                onClick={gethistory}
                title="Refresh gate passes"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
                  <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z" />
                </svg>
              </button>
            </div>
          </div>

          <div className="relative overflow-x-auto sm:rounded-lg">
            <table className="w-full text-sm text-left text-gray-500">
              <thead className="text-xs uppercase">
                <tr>
                  <th scope="col" className="px-6 py-3">Room</th>
                  <th scope="col" className="px-6 py-3">Resident</th>
                  <th scope="col" className="px-6 py-3">Purpose &amp; ID</th>
                  <th scope="col" className="px-6 py-3">Out Time</th>
                  <th scope="col" className="px-6 py-3">In Time</th>
                  <th scope="col" className="px-6 py-3">Status</th>
                  <th scope="col" className="px-6 py-3">Action</th>
                </tr>
              </thead>
              <tbody id="tbody">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center">Loading gate passes...</td>
                  </tr>
                ) : filteredPasses.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center">
                      {q ? 'No gate passes match your search.' : 'No gate passes found.'}
                    </td>
                  </tr>
                ) : (
                  filteredPasses.map((p) => {
                    const idStr = String(p._id);
                    const status = p.in_time ? 'Returned' : p.out_time ? 'Out' : 'Pending';
                    const badgeStyle =
                      status === 'Returned'
                        ? { background: '#d1fae5', color: '#065f46' }
                        : status === 'Out'
                        ? { background: '#e0f2fe', color: '#075985' }
                        : { background: '#fef3c7', color: '#92400e' };
                    const isBusy = busyId === idStr;
                    return (
                      <tr key={idStr}>
                        <th scope="row" className="px-6 py-4 whitespace-nowrap tabular-nums" style={{ fontWeight: 700, color: '#0f1d2e' }}>
                          Room {p.room_no}
                        </th>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span className="student-initials">{getInitials(p.name)}</span>
                            <span style={{ fontWeight: 600, color: '#0f1d2e' }}>{p.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4" style={{ minWidth: 160 }}>
                          <div style={{ fontWeight: 500, color: '#334155' }}>{p.Subject}</div>
                          <button
                            type="button"
                            className="admin-id-pill"
                            onClick={() => copyId(idStr)}
                            title="Click to copy full Pass ID"
                          >
                            {copiedId === idStr ? 'Copied!' : `ID …${idStr.slice(-6)}`}
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap tabular-nums">{formatIST(p.out_time)}</td>
                        <td className="px-6 py-4 whitespace-nowrap tabular-nums">{formatIST(p.in_time)}</td>
                        <td className="px-6 py-4">
                          <span className="admin-badge" style={badgeStyle}>{status}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {status === 'Pending' && (
                            <button
                              type="button"
                              className="admin-btn-teal"
                              disabled={isBusy}
                              onClick={() => updatePassTime(p._id, 'out')}
                            >
                              {isBusy ? '...' : 'Mark Out'}
                            </button>
                          )}
                          {status === 'Out' && (
                            <button
                              type="button"
                              className="admin-btn-emerald"
                              disabled={isBusy}
                              onClick={() => updatePassTime(p._id, 'in')}
                            >
                              {isBusy ? '...' : 'Mark In'}
                            </button>
                          )}
                          {status === 'Returned' && (
                            <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 600 }}>Closed</span>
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
