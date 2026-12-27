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

export const Adminpasses = () => {
  const { state, dispatch } = useContext(noteContext);
  const navigate = useNavigate();

  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('out'); // 'out' | 'in'
  const [manualId, setManualId] = useState('');
  const [scanning, setScanning] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [busyId, setBusyId] = useState('');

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
      const response = await fetch(`http://${state.backend}:${state.port}/api/ad/getallpasses`, {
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
      setStatusMsg({ type: 'error', text: 'Cannot connect to backend server (port 5000).' });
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
        // Scanner already stopped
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
      const response = await fetch(`http://${state.backend}:${state.port}${endpoint}`, {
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
        setStatusMsg({ type: 'error', text: json.message || 'Could not update gate pass.' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Failed to update gate pass. Check backend connection.' });
    } finally {
      setBusyId('');
    }
  };

  const startScanner = async () => {
    setStatusMsg({ type: '', text: '' });
    scanLockRef.current = false;
    try {
      const html5QrCode = new Html5Qrcode('admin-qr-reader');
      scannerRef.current = html5QrCode;
      setScanning(true);
      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 190, height: 190 } },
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

  const pendingCount = passes.filter((p) => !p.out_time && !p.in_time).length;
  const outCount = passes.filter((p) => p.out_time && !p.in_time).length;
  const returnedCount = passes.filter((p) => Boolean(p.in_time)).length;

  return (
    <div className="one two fourth justify-content-center calcby" style={{ flexDirection: 'column', gap: 20 }}>
      {/* Summary KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 16, width: '100%' }}>
        {[
          { label: 'Pending Out', value: pendingCount, accent: '#f59e0b' },
          { label: 'Currently Out', value: outCount, accent: '#3b82f6' },
          { label: 'Returned', value: returnedCount, accent: '#10b981' },
          { label: 'Total Passes', value: passes.length, accent: '#4f46e5' },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white shadow-soft-xl rounded-2xl"
            style={{ padding: '16px 20px', borderLeft: `4px solid ${card.accent}` }}
          >
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {card.label}
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginTop: 4, fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Status Banner */}
      {statusMsg.text && (
        <div
          role="alert"
          style={{
            width: '100%',
            padding: '12px 16px',
            borderRadius: 12,
            fontSize: '0.9rem',
            fontWeight: 600,
            background: statusMsg.type === 'success' ? '#d1fae5' : '#fee2e2',
            color: statusMsg.type === 'success' ? '#065f46' : '#991b1b',
          }}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Scanner + Manual Entry Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 20, width: '100%' }}>
        {/* QR Scanner Card */}
        <div className="bg-white shadow-soft-xl rounded-2xl" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
            <h5 style={{ margin: 0, fontWeight: 700, color: '#0f172a', fontSize: '1.05rem' }}>QR Gate Scanner</h5>
            <select
              id="whatsacn"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: 10,
                border: '1.5px solid #cbd5e1',
                background: '#f8fafc',
                fontWeight: 600,
                fontSize: '0.84rem',
                color: '#0f172a',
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
              minHeight: 210,
              borderRadius: 14,
              background: '#0f172a',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#94a3b8',
              fontSize: '0.85rem',
            }}
          >
            {!scanning && 'Click Start Scanner to scan student QR'}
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
                borderRadius: 12,
                border: '1px solid #cbd5e1',
                background: scanning ? '#fef2f2' : '#f1f5f9',
                color: scanning ? '#dc2626' : '#64748b',
                fontWeight: 700,
                fontSize: '0.9rem',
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
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            color: '#fff',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h5 style={{ margin: '0 0 6px 0', fontWeight: 700, fontSize: '1.05rem', color: '#fff' }}>
              Manual Out / In Time Entry
            </h5>
            <p style={{ margin: '0 0 18px 0', fontSize: '0.84rem', color: '#cbd5e1' }}>
              No camera? Paste the 24-character Gate Pass ID or use the quick buttons in the table below.
            </p>
            <label htmlFor="manual-token-id" style={{ fontSize: '0.78rem', fontWeight: 600, color: '#cbd5e1', marginBottom: 6, display: 'block' }}>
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
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(255,255,255,0.1)',
                color: '#fff',
                fontSize: '0.88rem',
                fontFamily: 'monospace',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
            <button
              type="button"
              disabled={Boolean(busyId)}
              onClick={() => updatePassTime(manualId, 'out')}
              style={{
                flex: 1,
                padding: '11px 14px',
                borderRadius: 12,
                border: 'none',
                background: '#3b82f6',
                color: '#fff',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Mark Out
            </button>
            <button
              type="button"
              disabled={Boolean(busyId)}
              onClick={() => updatePassTime(manualId, 'in')}
              style={{
                flex: 1,
                padding: '11px 14px',
                borderRadius: 12,
                border: 'none',
                background: '#10b981',
                color: '#fff',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Mark In
            </button>
          </div>
        </div>
      </div>

      {/* Recent Gate Passes Table */}
      <div className="relative flex flex-col min-w-0 break-words bg-white shadow-soft-xl rounded-2xl bg-clip-border p-4" style={{ width: '100%' }}>
        <div className="relative overflow-x-auto sm:rounded-lg">
          <div className="reloadhistorydiv">
            <p>Recent Gate Passes ({passes.length})</p>
            <button
              type="button"
              className="text-black bg-gray-100 hover:bg-gray-200 font-medium rounded-lg text-sm p-2.5 text-center inline-flex items-center"
              onClick={gethistory}
              title="Refresh gate passes"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
                <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z" />
              </svg>
            </button>
          </div>

          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3">Room</th>
                <th scope="col" className="px-6 py-3">Student</th>
                <th scope="col" className="px-6 py-3">Purpose</th>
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
              ) : passes.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center">No gate passes found.</td>
                </tr>
              ) : (
                passes.map((p) => {
                  const status = p.in_time ? 'Returned' : p.out_time ? 'Out' : 'Pending';
                  const badgeStyle =
                    status === 'Returned'
                      ? { background: '#d1fae5', color: '#065f46' }
                      : status === 'Out'
                      ? { background: '#dbeafe', color: '#1e40af' }
                      : { background: '#fef3c7', color: '#92400e' };
                  const isBusy = busyId === String(p._id);
                  return (
                    <tr key={p._id} className="bg-white border-b">
                      <th scope="row" className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                        Room {p.room_no}
                      </th>
                      <td className="px-6 py-4" style={{ fontWeight: 600, color: '#0f172a' }}>{p.name}</td>
                      <td className="px-6 py-4">
                        <div>{p.Subject}</div>
                        <div style={{ fontSize: '0.68rem', color: '#94a3b8', fontFamily: 'monospace' }}>
                          {String(p._id)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">{formatIST(p.out_time)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{formatIST(p.in_time)}</td>
                      <td className="px-6 py-4">
                        <span style={{ ...badgeStyle, display: 'inline-block', padding: '4px 12px', borderRadius: '999px', fontSize: '0.76rem', fontWeight: 600 }}>
                          {status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {status === 'Pending' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => updatePassTime(p._id, 'out')}
                            style={{
                              padding: '6px 12px',
                              borderRadius: 8,
                              border: 'none',
                              background: '#3b82f6',
                              color: '#fff',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            {isBusy ? '...' : 'Mark Out'}
                          </button>
                        )}
                        {status === 'Out' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => updatePassTime(p._id, 'in')}
                            style={{
                              padding: '6px 12px',
                              borderRadius: 8,
                              border: 'none',
                              background: '#10b981',
                              color: '#fff',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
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
  );
};
