import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import noteContext from '../context/noteContext';
import downloadjs from 'downloadjs';
import html2canvas from 'html2canvas';
import qrcode from 'qrcode';
import ArrowRightRoundedIcon from '@mui/icons-material/ArrowRightRounded';

const formatIST = (value) => {
  if (!value) return { d: '—', t: '—' };
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return { d: '—', t: '—' };
  const d = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(dt);
  const t = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(dt);
  return { d, t };
};

const getTodayInputDate = () => {
  const dt = new Date();
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const Vichla = () => {
  const navigate = useNavigate();
  const { state, dispatch } = useContext(noteContext);
  const historyRef = useRef(null);

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [divstatus, setdivstatus] = useState(0);
  const [alertMsg, setAlertMsg] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);

  // Controlled form state
  const [expDate, setExpDate] = useState(getTodayInputDate());
  const [expTime, setExpTime] = useState('19:00');
  const [purpose, setPurpose] = useState('');
  const [mobile, setMobile] = useState(state.user_mobile || '');

  // Pass template state for PNG download
  const [passData, setPassData] = useState({
    name: '',
    room_no: '',
    mobile: '',
    token_no: '',
    g1: '',
    g2: '',
    subject: '',
    qr: '',
  });

  const dothis = () => {
    dispatch({ type: 'UPDATE_VALUE', payload: true });
    dispatch({ type: 'UPDATE_AVALUE', payload: false });
  };

  const gethistory = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://${state.backend}:${state.port}/api/g/gatetoken`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('token'),
        },
      });
      const json = await response.json();
      if (json.response && Array.isArray(json.history)) {
        setHistory(json.history);
      }
    } catch (err) {
      console.error('Failed to fetch gate pass history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (localStorage.getItem('token')) {
      if (localStorage.getItem('room_no')) {
        dothis();
        gethistory();
      } else {
        navigate('/home');
      }
    } else {
      navigate('/signin');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (state.user_mobile && !mobile) {
      setMobile(String(state.user_mobile));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.user_mobile]);

  const preparePassForDownload = async (item) => {
    const tokenId = String(item.token_no || item._id || '');
    if (!tokenId) return null;
    const qr = await qrcode.toDataURL(tokenId, { width: 260, margin: 1 });
    const created = formatIST(item.date);
    const data = {
      name: item.name || state.user_name,
      room_no: item.room_no || state.user_room,
      mobile: mobile || state.user_mobile || '-',
      token_no: tokenId,
      g1: item.g1 || created.d,
      g2: item.g2 || created.t,
      subject: item.Subject || item.subject || '',
      qr,
    };
    setPassData(data);
    return data;
  };

  const downloadPassImage = async (item) => {
    if (!item) return;
    setDownloading(true);
    try {
      await preparePassForDownload(item);
      // Wait for React to paint updated QR image
      await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 180)));
      const element = document.getElementById('token_template');
      if (!element) return;
      element.style.display = 'flex';
      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const dataURL = canvas.toDataURL('image/png');
      downloadjs(dataURL, `gate-pass-${String(item.token_no || item._id).slice(-6)}.png`, 'image/png');
      element.style.display = 'none';
    } catch (err) {
      console.error('Download failed:', err);
    } finally {
      setDownloading(false);
    }
  };

  const mind = async () => {
    setAlertMsg({ type: '', text: '' });
    setExpDate(getTodayInputDate());
    try {
      const response = await fetch(`http://${state.backend}:${state.port}/api/g/fetchlasttoken`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('token'),
        },
      });
      const json = await response.json();
      if (json.status) {
        setdivstatus(0);
      } else {
        setdivstatus(1);
        if (json.last_data) {
          await preparePassForDownload(json.last_data);
          setAlertMsg({
            type: 'warn',
            text: !json.ot
              ? 'You already have an active gate pass waiting for Out Time.'
              : 'You are currently marked Out. Please ask admin to mark In Time when you return.',
          });
        }
      }
    } catch (err) {
      setAlertMsg({ type: 'error', text: 'Cannot connect to backend server (port 5000).' });
    }
  };

  const handle = async (e) => {
    e.preventDefault();
    setAlertMsg({ type: '', text: '' });
    if (!expDate || !expTime) {
      setAlertMsg({ type: 'error', text: 'Please select expected return date and time.' });
      return;
    }
    if (purpose.trim().length < 3) {
      setAlertMsg({ type: 'error', text: 'Please enter a valid purpose (min 3 characters).' });
      return;
    }

    setSubmitting(true);
    try {
      const expectedISO = new Date(`${expDate}T${expTime}`).toISOString();
      const response = await fetch(`http://${state.backend}:${state.port}/api/g/gatetoken`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('token'),
        },
        body: JSON.stringify({ Subject: purpose.trim(), It: expectedISO }),
      });
      const json = await response.json();
      if (json.response && json.newtoken_request) {
        setdivstatus(1);
        setPurpose('');
        await preparePassForDownload(json.newtoken_request);
        setAlertMsg({
          type: 'success',
          text: json.message || 'Gate pass generated! You can download it below.',
        });
        gethistory();
      } else {
        setAlertMsg({ type: 'error', text: json.message || 'Could not generate gate pass.' });
      }
    } catch (err) {
      setAlertMsg({ type: 'error', text: 'Cannot connect to backend server (port 5000).' });
    } finally {
      setSubmitting(false);
    }
  };

  const activePass = history.length > 0 && !history[0].in_time ? history[0] : null;
  const scrollToHistory = () => historyRef.current?.scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      <div className="one two threegp">
        <div className="flex flex-wrap mt-6 -mx-3 billoone" style={{ width: '100%' }}>
          <div className="w-half px-3 mb-6 lg:mb-0 lg:flex-none ww50">
            <div className="relative flex flex-col min-w-0 break-words bg-white shadow-soft-xl rounded-2xl bg-clip-border h100" id="fb50">
              <div className="flex-auto p-4">
                <div className="flex flex-col h-full">
                  <h5 className="font-bold" style={{ marginBottom: 12 }}>Gate Pass Rules</h5>
                  <ul className="mb-2 grules" style={{ paddingLeft: 0, listStyle: 'none' }}>
                    <li className="m-2 daj" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <ArrowRightRoundedIcon /> A gate pass can only be used once
                    </li>
                    <li className="m-2 daj" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <ArrowRightRoundedIcon /> Admin marks Out Time when leaving &amp; In Time on return
                    </li>
                    <li className="m-2 daj" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <ArrowRightRoundedIcon /> You cannot apply for a new pass until previous In Time is marked
                    </li>
                    <li className="m-2 daj" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <ArrowRightRoundedIcon /> Return to hostel before 8:00 PM
                    </li>
                  </ul>
                  {activePass && (
                    <div
                      style={{
                        marginTop: 'auto',
                        padding: '10px 14px',
                        borderRadius: 12,
                        background: activePass.out_time ? '#dbeafe' : '#fef3c7',
                        color: activePass.out_time ? '#1e40af' : '#92400e',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                      }}
                    >
                      Active Pass: {activePass.Subject} ({activePass.out_time ? 'Currently Out' : 'Pending Out Time'})
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="w-half px-3 lg:flex-none belo50">
            <div className="border-black/12.5 shadow-soft-xl relative flex h-full min-w-0 flex-col break-words rounded-2xl border-0 border-solid bg-white bg-clip-border p-4" id="underb50">
              <div className="relative h-full overflow-hidden bg-cover rounded-xl bckk2">
                <span className="absolute top-0 left-0 w-full h-full bg-center bg-cover bg-gradient-to-tl from-gray-900 to-slate-800 opacity-80"></span>
                <div className="relative z-10 flex flex-col flex-auto h-full p-4" style={{ justifyContent: 'center', alignItems: 'center', gap: 12 }}>
                  <h5 className="font-bold text-white" style={{ fontSize: '1.4rem', margin: 0 }}>Gate Pass</h5>
                  <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.86rem', margin: 0, textAlign: 'center' }}>
                    Apply for a leave token, download QR pass, and track Out / In time
                  </p>
                  <div className="flex" style={{ gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
                    <button
                      type="button"
                      className="btn text-white font-medium rounded-lg text-sm px-5 py-2.5"
                      style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', border: 'none' }}
                      data-bs-toggle="modal"
                      data-bs-target="#exampleModal2"
                      onClick={mind}
                    >
                      Apply New
                    </button>
                    <button
                      type="button"
                      className="btn text-white font-medium rounded-lg text-sm px-5 py-2.5"
                      style={{ background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.35)' }}
                      onClick={scrollToHistory}
                    >
                      History
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div ref={historyRef} className="one two fourth justify-content-center calcby">
        <div className="relative flex flex-col min-w-0 break-words bg-white shadow-soft-xl rounded-2xl bg-clip-border h100 p-4">
          <div className="relative overflow-x-auto sm:rounded-lg">
            <div className="reloadhistorydiv">
              <p>Gate Pass History ({history.length})</p>
              <button
                type="button"
                className="text-black bg-gray-100 hover:bg-gray-200 font-medium rounded-lg text-sm p-2.5 text-center inline-flex items-center"
                onClick={gethistory}
                title="Refresh history"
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
                  <th scope="col" className="px-6 py-3">Purpose</th>
                  <th scope="col" className="px-6 py-3">Expected Return</th>
                  <th scope="col" className="px-6 py-3">Out Time</th>
                  <th scope="col" className="px-6 py-3">In Time</th>
                  <th scope="col" className="px-6 py-3">Status</th>
                  <th scope="col" className="px-6 py-3">Pass</th>
                </tr>
              </thead>
              <tbody id="tbody">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center">Loading gate passes...</td>
                  </tr>
                ) : history.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center">No gate pass history yet.</td>
                  </tr>
                ) : (
                  history.map((item) => {
                    const out = formatIST(item.out_time);
                    const inn = formatIST(item.in_time);
                    const exp = formatIST(item.expected_in_time);
                    const status = item.in_time ? 'Returned' : item.out_time ? 'Out' : 'Pending';
                    const badgeStyle =
                      status === 'Returned'
                        ? { background: '#d1fae5', color: '#065f46' }
                        : status === 'Out'
                        ? { background: '#dbeafe', color: '#1e40af' }
                        : { background: '#fef3c7', color: '#92400e' };
                    return (
                      <tr key={item._id} className="bg-white border-b">
                        <td className="px-6 py-4" style={{ fontWeight: 600, color: '#0f172a' }}>
                          <div>{item.Subject}</div>
                          <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontFamily: 'monospace' }}>
                            ID: {String(item._id)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">{exp.d !== '—' ? `${exp.d}, ${exp.t}` : '—'}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{out.d !== '—' ? `${out.d}, ${out.t}` : '—'}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{inn.d !== '—' ? `${inn.d}, ${inn.t}` : '—'}</td>
                        <td className="px-6 py-4">
                          <span style={{ ...badgeStyle, display: 'inline-block', padding: '4px 12px', borderRadius: '999px', fontSize: '0.76rem', fontWeight: 600 }}>
                            {status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            type="button"
                            className="pview"
                            disabled={downloading}
                            onClick={() => downloadPassImage(item)}
                          >
                            Download
                          </button>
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

      {/* Off-screen printable QR Gate Pass template */}
      <div
        id="token_template"
        style={{
          display: 'none',
          height: '500px',
          width: '400px',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)',
          color: '#0f172a',
          fontSize: '14px',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '350px',
            height: '442px',
            background: '#ffffff',
            borderRadius: '16px',
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.15)',
            margin: '30px',
            overflow: 'hidden',
          }}
        >
          <header
            style={{
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              padding: '12px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ color: '#fff', fontSize: '16px', fontWeight: 800 }}>GATE PASS</span>
            <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: '11px', fontWeight: 600 }}>ABH HOSTEL</span>
          </header>
          <section style={{ padding: '16px 20px 8px' }}>
            <h4 style={{ textTransform: 'uppercase', margin: '0 0 8px 0', fontWeight: 800, fontSize: '18px' }}>
              {passData.name}
            </h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#475569', fontWeight: 600 }}>
              <span>Room: {passData.room_no}</span>
              <span>Mob: {passData.mobile}</span>
            </div>
            {passData.subject && (
              <div style={{ marginTop: 6, fontSize: '12px', color: '#64748b' }}>
                Purpose: <strong style={{ color: '#0f172a' }}>{passData.subject}</strong>
              </div>
            )}
          </section>
          <hr style={{ opacity: 0.15, width: '90%', margin: '8px auto' }} />
          <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px 0' }}>
            <div style={{ width: '160px', height: '160px', padding: '8px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
              {passData.qr && <img src={passData.qr} alt="Gate Pass QR" style={{ width: '100%', height: '100%' }} />}
            </div>
            <p style={{ fontSize: '12px', fontWeight: 700, fontFamily: 'monospace', marginTop: '10px', color: '#334155' }}>
              {passData.token_no}
            </p>
          </section>
          <hr style={{ opacity: 0.15, width: '90%', margin: '4px auto' }} />
          <section style={{ textAlign: 'center', padding: '8px 16px', fontSize: '11px', color: '#64748b' }}>
            Generated on {passData.g1} at {passData.g2}
          </section>
        </div>
      </div>

      {/* Apply New Modal */}
      <div className="modal fade" id="exampleModal2" tabIndex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h1 className="modal-title fs-5" id="exampleModalLabel">Apply Gate Pass</h1>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div className="modal-body">
              <form onSubmit={handle}>
                {alertMsg.text && (
                  <div
                    role="alert"
                    style={{
                      padding: '12px 14px',
                      borderRadius: 12,
                      fontSize: '0.86rem',
                      marginBottom: 16,
                      background:
                        alertMsg.type === 'success'
                          ? '#d1fae5'
                          : alertMsg.type === 'warn'
                          ? '#fef3c7'
                          : '#fee2e2',
                      color:
                        alertMsg.type === 'success'
                          ? '#065f46'
                          : alertMsg.type === 'warn'
                          ? '#92400e'
                          : '#991b1b',
                    }}
                  >
                    <div>{alertMsg.text}</div>
                    {divstatus === 1 && passData.token_no && (
                      <button
                        type="button"
                        onClick={() => downloadPassImage(passData)}
                        disabled={downloading}
                        style={{
                          marginTop: 10,
                          padding: '6px 14px',
                          borderRadius: 8,
                          border: 'none',
                          background: '#0f172a',
                          color: '#fff',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {downloading ? 'Preparing QR...' : 'Download Gate Pass PNG'}
                      </button>
                    )}
                  </div>
                )}

                <div className={`grid gap-4 mb-4 md:grid-cols-2 ${divstatus === 1 ? 'divdisable' : ''}`}>
                  <div>
                    <label htmlFor="date" className="block mb-2 text-sm font-medium text-gray-900">Expected In Date</label>
                    <input
                      type="date"
                      id="date"
                      min={getTodayInputDate()}
                      value={expDate}
                      onChange={(e) => setExpDate(e.target.value)}
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="inTime" className="block mb-2 text-sm font-medium text-gray-900">Expected In Time</label>
                    <input
                      type="time"
                      id="inTime"
                      value={expTime}
                      onChange={(e) => setExpTime(e.target.value)}
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="purpose" className="block mb-2 text-sm font-medium text-gray-900">Purpose</label>
                    <input
                      type="text"
                      id="purpose"
                      placeholder="Shopping / Hospital / Home"
                      value={purpose}
                      onChange={(e) => setPurpose(e.target.value)}
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="mobile" className="block mb-2 text-sm font-medium text-gray-900">Mobile</label>
                    <input
                      type="tel"
                      id="mobile"
                      placeholder="9876543210"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
                    />
                  </div>
                </div>

                <div className="modal-footer" style={{ padding: '14px 0 0', background: 'transparent' }}>
                  <button type="button" className="btn btn-secondary grcolor font-medium rounded-lg text-sm px-4 py-2.5" data-bs-dismiss="modal">
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={divstatus === 1 || submitting}
                    className={`text-white font-medium rounded-lg text-sm px-5 py-2.5 extrablue ${divstatus === 1 ? 'divdisable' : ''}`}
                  >
                    {submitting ? 'Generating...' : 'Submit'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
