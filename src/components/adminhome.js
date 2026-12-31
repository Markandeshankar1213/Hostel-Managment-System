import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from "react-router-dom";
import noteContext from '../context/noteContext';
import MeetingRoomRoundedIcon from '@mui/icons-material/MeetingRoomRounded';
import WarningRoundedIcon from '@mui/icons-material/WarningRounded';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';
import BadgeRoundedIcon from '@mui/icons-material/BadgeRounded';

export const Adminhome = () => {
  const { state, dispatch } = useContext(noteContext);
  const navigate = useNavigate();

  const [residents, setResidents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    roomsLeft: '-',
    todayAttendance: '-',
    todayPasses: '-',
    pendingComplains: '-'
  });

  useEffect(() => {
    if (localStorage.getItem('admintoken')) {
      dothis();
      getalldata();
      getStats();
    } else {
      dothis();
      navigate("/signin");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function dothis() {
    dispatch({ type: 'UPDATE_VALUE', payload: false });
    dispatch({ type: 'UPDATE_AVALUE', payload: true });
  }

  const getStats = async () => {
    try {
      const response = await fetch(`${state.apiBase}/api/ad/stats`, {
        method: 'get',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('admintoken')
        }
      });
      const json = await response.json();
      if (json.response && json.stats) {
        setStats(json.stats);
      }
    } catch (err) {
      console.error('Failed to load dashboard stats:', err);
    }
  };

  const getalldata = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${state.apiBase}/api/ad/getallusers`, {
        method: 'get',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('admintoken')
        },
      });
      const json = await response.json();
      if (json.response && Array.isArray(json.data)) {
        setResidents(json.data);
      }
    } catch (err) {
      console.error('Failed to load residents:', err);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'S';
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
  };

  let rott = 360;
  const reloadhistory = async () => {
    const elly = document.getElementById('tero');
    if (elly) {
      elly.style.transform = `rotate(${rott}deg)`;
      rott = rott + 360;
    }
    await Promise.all([getalldata(), getStats()]);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredResidents = residents.filter((r) => {
    if (!normalizedQuery) return true;
    return (
      String(r.room_no || '').toLowerCase().includes(normalizedQuery) ||
      String(r.name || '').toLowerCase().includes(normalizedQuery) ||
      String(r.email || '').toLowerCase().includes(normalizedQuery)
    );
  });

  const todayIST = new Date().toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  return (
    <>
      <div className="exec-topbar">
        <div>
          <div className="exec-topbar-eyebrow">Amarkantak Boys Hostel</div>
          <h1 className="exec-topbar-title">Warden Command Center</h1>
          <p className="exec-topbar-sub">{todayIST} · Live hostel occupancy, attendance & gate operations</p>
        </div>
        <div className="exec-topbar-right">
          <span className="exec-status-badge">
            <span className="exec-status-dot"></span>
            {residents.length} Residents
          </span>
        </div>
      </div>

      <div className="exec-quick-links">
        <Link to="/adminpasses" className="exec-quick-pill pill-primary">Scan Gate Pass</Link>
        <Link to="/adminannouncements" className="exec-quick-pill">Post Notice</Link>
        <Link to="/adminmess" className="exec-quick-pill">Manage Mess</Link>
        <Link to="/adminattendance" className="exec-quick-pill">Attendance Logs</Link>
      </div>

      <div className="upperw">
        <div className="flex flex-wrap -mx-3">
          <div className="w-full max-w-full px-3 mb-6 sm:w-1/2 sm:flex-none xl:mb-0 xl:w-1/4">
            <div className="relative flex flex-col min-w-0 break-words bg-white shadow-soft-xl rounded-2xl bg-clip-border">
              <div className="flex-auto p-4">
                <div className="flex flex-row -mx-3" style={{ alignItems: 'center' }}>
                  <div className="flex-none w-2/3 max-w-full px-3">
                    <p className="mb-0 font-semibold leading-normal text-xs uppercase" style={{ color: "#64748b", letterSpacing: '0.05em' }}>Rooms Left</p>
                    <h5 className="mb-0 font-bold hclass">{stats.roomsLeft}</h5>
                  </div>
                  <div className="px-3 text-right basis-1/3">
                    <div className="inline-flex w-12 h-12 items-center justify-center rounded-xl kpi-chip-teal">
                      <MeetingRoomRoundedIcon />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full max-w-full px-3 mb-6 sm:w-1/2 sm:flex-none xl:mb-0 xl:w-1/4">
            <div className="relative flex flex-col min-w-0 break-words bg-white shadow-soft-xl rounded-2xl bg-clip-border">
              <div className="flex-auto p-4">
                <div className="flex flex-row -mx-3" style={{ alignItems: 'center' }}>
                  <div className="flex-none w-2/3 max-w-full px-3">
                    <p className="mb-0 font-semibold leading-normal text-xs uppercase" style={{ color: "#64748b", letterSpacing: '0.05em' }}>Attendance</p>
                    <h5 className="mb-0 font-bold hclass">{stats.todayAttendance}</h5>
                  </div>
                  <div className="px-3 text-right basis-1/3">
                    <div className="inline-flex w-12 h-12 items-center justify-center rounded-xl kpi-chip-emerald">
                      <BadgeRoundedIcon />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full max-w-full px-3 mb-6 sm:w-1/2 sm:flex-none xl:mb-0 xl:w-1/4">
            <div className="relative flex flex-col min-w-0 break-words bg-white shadow-soft-xl rounded-2xl bg-clip-border">
              <div className="flex-auto p-4">
                <div className="flex flex-row -mx-3" style={{ alignItems: 'center' }}>
                  <div className="flex-none w-2/3 max-w-full px-3">
                    <p className="mb-0 font-semibold leading-normal text-xs uppercase" style={{ color: "#64748b", letterSpacing: '0.05em' }}>Gate Passes</p>
                    <h5 className="mb-0 font-bold hclass">{stats.todayPasses}</h5>
                  </div>
                  <div className="px-3 text-right basis-1/3">
                    <div className="inline-flex w-12 h-12 items-center justify-center rounded-xl kpi-chip-amber">
                      <QrCode2RoundedIcon />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full max-w-full px-3 sm:w-1/2 sm:flex-none xl:w-1/4">
            <div className="relative flex flex-col min-w-0 break-words bg-white shadow-soft-xl rounded-2xl bg-clip-border">
              <div className="flex-auto p-4">
                <div className="flex flex-row -mx-3" style={{ alignItems: 'center' }}>
                  <div className="flex-none w-2/3 max-w-full px-3">
                    <p className="mb-0 font-semibold leading-normal text-xs uppercase" style={{ color: "#64748b", letterSpacing: '0.05em' }}>Complains</p>
                    <h5 className="mb-0 font-bold hclass">{stats.pendingComplains}</h5>
                  </div>
                  <div className="px-3 text-right basis-1/3">
                    <div className="inline-flex w-12 h-12 items-center justify-center rounded-xl kpi-chip-danger">
                      <WarningRoundedIcon />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="downward">
        <div className="one two fourth justify-content-center calcby">
          <div className='relative flex flex-col min-w-0 break-words bg-white shadow-soft-xl rounded-2xl bg-clip-border h100 p-4'>
            <div className="relative overflow-x-auto sm:rounded-lg" style={{ maxHeight: "480px" }}>
              <div className='reloadhistorydiv' style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: '1.08rem', color: '#0f1d2e', margin: 0 }}>
                    Room Allotment Directory
                  </p>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 2 }}>
                    Showing {filteredResidents.length} of {residents.length} allocated residents
                  </div>
                </div>
                <div className="sbTnsdiv" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    className="admin-search-input"
                    placeholder="Search room, name or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button
                    className="font-medium rounded-lg text-sm p-2.5 text-center inline-flex items-center"
                    id='refdiv'
                    onClick={reloadhistory}
                    title="Refresh data"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-arrow-clockwise trotate" id='tero' viewBox="0 0 16 16">
                      <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
                      <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z" />
                    </svg>
                  </button>
                </div>
              </div>

              <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs uppercase">
                  <tr>
                    <th scope="col" className="px-6 py-3">Room</th>
                    <th scope="col" className="px-6 py-3">Resident</th>
                    <th scope="col" className="px-6 py-3">Email</th>
                    <th scope="col" className="px-6 py-3">Status</th>
                    <th scope="col" className="px-6 py-3">Contact</th>
                  </tr>
                </thead>
                <tbody id='tbody'>
                  {loading ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>
                        Loading resident directory...
                      </td>
                    </tr>
                  ) : filteredResidents.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>
                        {normalizedQuery ? 'No residents match your search.' : 'No rooms allocated yet.'}
                      </td>
                    </tr>
                  ) : (
                    filteredResidents.map((r) => (
                      <tr key={r.room_no}>
                        <th scope="row" className="px-6 py-4 font-medium whitespace-nowrap tabular-nums" style={{ color: '#0f1d2e', fontWeight: 700 }}>
                          Room {r.room_no}
                        </th>
                        <td className="px-6 py-4">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span className="student-initials">{getInitials(r.name)}</span>
                            <span style={{ fontWeight: 600, color: '#0f1d2e' }}>{r.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">{r.email}</td>
                        <td className="px-6 py-4">
                          <span style={{ padding: '4px 10px', borderRadius: '999px', background: '#ecfdf5', color: '#065f46', border: '1px solid rgba(5,150,105,0.2)', fontSize: '0.73rem', fontWeight: 700 }}>
                            Allocated
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button className='pview' onClick={() => { window.location.href = `mailto:${r.email}`; }}>
                            Email
                          </button>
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
    </>
  );
};
