import React, { useState, useEffect, useContext } from "react";
import noteContext from '../context/noteContext';
import { Link, useNavigate, useLocation } from "react-router-dom";
import plogo from './static/abh-rocket.jpg';
import vec2 from './static/vec2.jpg';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import QrCodeRoundedIcon from '@mui/icons-material/QrCodeRounded';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import MoveToInboxRoundedIcon from '@mui/icons-material/MoveToInboxRounded';
import CrisisAlertRoundedIcon from '@mui/icons-material/CrisisAlertRounded';
import CampaignRoundedIcon from '@mui/icons-material/CampaignRounded';
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded';
import axios from 'axios';

export const Adminsidebar = () => {
  const location = useLocation();
  const p = location.pathname;
  const isact =
    p === '/adminpasses' ? 2
    : p === '/adminfeedback' ? 3
    : p === '/admincomplains' ? 4
    : p === '/adminattendance' ? 5
    : p === '/adminannouncements' ? 6
    : p === '/adminmess' ? 7
    : 1;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoAlert, setPhotoAlert] = useState({ type: '', text: '' });
  const { state, dispatch } = useContext(noteContext);
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
  }, [p]);

  useEffect(() => {
    const token = localStorage.getItem('admintoken');
    if (!token) return;
    const fetchAdminProfile = async () => {
      try {
        const res = await fetch(`${state.apiBase}/api/admin_auth/getadmin`, {
          headers: { 'auth-token': token },
        });
        const json = await res.json();
        if (json.response && json.user) {
          dispatch({
            type: 'UPDATE_ADMIN_PROFILE',
            payload: {
              name: json.user.name,
              email: json.user.email,
              role: json.user.role,
              photo_url: json.user.photo_url
                ? `${state.apiBase}/api/a/newupload/${json.user.photo_url}`
                : 'vec2.jpg',
            },
          });
        }
      } catch (err) {
        // Ignore silent profile fetch error
      }
    };
    fetchAdminProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.adminsidebar]);

  const setact = () => setMobileOpen(false);

  const logout = () => {
    localStorage.clear();
    setMobileOpen(false);
    dispatch({ type: 'UPDATE_AVALUE', payload: false });
    dispatch({
      type: 'UPDATE_ADMIN_PROFILE',
      payload: { name: 'Hostel Admin', email: '', role: 'admin', photo_url: 'vec2.jpg' },
    });
    navigate("/signin");
  };

  const handleAdminPhotoUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setPhotoAlert({ type: 'error', text: 'Please select an image smaller than 5 MB.' });
      e.target.value = '';
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    setUploadingPhoto(true);
    setPhotoAlert({ type: '', text: '' });
    try {
      const res = await axios.post(`${state.apiBase}/api/admin_auth/uploadphoto`, formData, {
        headers: { 'auth-token': localStorage.getItem('admintoken') },
      });
      if (res.data.response && res.data.url) {
        dispatch({ type: 'UPDATE_ADMIN_PROFILE', payload: { photo_url: res.data.url } });
        setPhotoAlert({ type: 'success', text: res.data.message || 'Profile photo updated!' });
      } else {
        setPhotoAlert({ type: 'error', text: res.data.message || 'Upload failed.' });
      }
    } catch (err) {
      setPhotoAlert({
        type: 'error',
        text: err?.response?.data?.message || 'Photo upload failed. Please try PNG, JPG, or WebP.',
      });
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const avatarSrc =
    state.admin_photo_url && state.admin_photo_url.startsWith('http')
      ? state.admin_photo_url
      : vec2;

  return (
    <>
      <div className={`mobile-topbar ${state.adminsidebar ? '' : 'displaynone'}`}>
        <button
          type="button"
          id="admin-hambutton"
          className="colbtn"
          aria-label="Toggle menu"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <div className={`bar-top ${mobileOpen ? 'bar-topr' : ''}`}></div>
          <div className={`bar-middle ${mobileOpen ? 'bar-middler' : ''}`}></div>
          <div className={`bar-bottom ${mobileOpen ? 'bar-bottomr' : ''}`}></div>
        </button>
        <div className="mobile-topbar-brand">
          <img src={plogo} alt="ABH Logo" />
          <span>ABH Warden Console</span>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <div id="sideid" className={`bckol ${state.adminsidebar ? '' : 'displaynone'} ${mobileOpen ? 'mobile-drawer-open' : ''}`}>
        <div className="h-19.5" style={{ flexShrink: 0, width: '100%' }}>
          <Link className="sidebar-brand-link" to="/adminhome">
            <img
              src={plogo}
              style={{ width: 38, height: 38, borderRadius: 10, objectFit: 'cover', flexShrink: 0, border: '1.5px solid rgba(45, 212, 191, 0.45)' }}
              alt="ABH Logo"
            />
            <div className="sidebar-brand-meta">
              <span className="sidebar-brand-title">ABH Hostel</span>
              <span className="sidebar-brand-sub">Warden Console</span>
            </div>
          </Link>
        </div>
        <hr />
        <div className="sidebar-nav-wrap">
          <div className="sidebar-section-label">Operations</div>
          <ul id="udlist">
            <li className="mt-0.5 w-full">
              <Link onClick={setact} className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact === 1 && "shadow-soft-xl rounded-lg bg-white"}`} to="/adminhome">
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5 ${isact === 1 && "bluegrad"}`}>
                  <HomeRoundedIcon className={`${isact === 1 ? 'whitess' : 'blackss'}`} />
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">Home</span>
              </Link>
            </li>
            <li className="mt-0.5 w-full" id="leavepassli">
              <Link onClick={setact} className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact === 2 && "shadow-soft-xl rounded-lg bg-white"}`} to="/adminpasses">
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5 ${isact === 2 && "bluegrad"}`}>
                  <QrCodeRoundedIcon className={`${isact === 2 ? 'whitess' : 'blackss'}`} />
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">Leave Pass</span>
              </Link>
            </li>
            <li className="mt-0.5 w-full" id="complainsli">
              <Link onClick={setact} className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact === 4 && "shadow-soft-xl rounded-lg bg-white"}`} to="/admincomplains">
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5 ${isact === 4 && "bluegrad"}`}>
                  <CrisisAlertRoundedIcon className={`${isact === 4 ? 'whitess' : 'blackss'}`} />
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">Complains</span>
              </Link>
            </li>
            <li className="mt-0.5 w-full" id="attendanceli">
              <Link onClick={setact} className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact === 5 && "shadow-soft-xl rounded-lg bg-white"}`} to="/adminattendance">
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5 ${isact === 5 && "bluegrad"}`}>
                  <MoveToInboxRoundedIcon className={`${isact === 5 ? 'whitess' : 'blackss'}`} />
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">Attendance</span>
              </Link>
            </li>
            <li className="mt-0.5 w-full" id="feedbackli">
              <Link onClick={setact} className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact === 3 && "shadow-soft-xl rounded-lg bg-white"}`} to="/adminfeedback">
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5 ${isact === 3 && "bluegrad"}`}>
                  <CalendarMonthIcon className={`${isact === 3 ? 'whitess' : 'blackss'}`} />
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">Feedback</span>
              </Link>
            </li>
            <li className="mt-0.5 w-full" id="announcementsli">
              <Link onClick={setact} className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact === 6 && "shadow-soft-xl rounded-lg bg-white"}`} to="/adminannouncements">
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5 ${isact === 6 && "bluegrad"}`}>
                  <CampaignRoundedIcon className={`${isact === 6 ? 'whitess' : 'blackss'}`} />
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">Announcements</span>
              </Link>
            </li>
            <li className="mt-0.5 w-full" id="messli">
              <Link onClick={setact} className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact === 7 && "shadow-soft-xl rounded-lg bg-white"}`} to="/adminmess">
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5 ${isact === 7 && "bluegrad"}`}>
                  <RestaurantRoundedIcon className={`${isact === 7 ? 'whitess' : 'blackss'}`} />
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">Mess Bills</span>
              </Link>
            </li>
          </ul>
        </div>
        <div className="sidebar-footer">
          <div sidenav-card="">
            <div className="relative z-20 w-full p-3 text-left text-white">
              <div className="d-flex" style={{ alignItems: 'center' }}>
                <div className="vecdiv">
                  <img className="vec2" src={avatarSrc} alt="Admin profile" />
                </div>
                <div className="contentdata">
                  <div className="onee onec">{state.admin_name}</div>
                  <div className="tonee onec">Hostel Warden</div>
                </div>
              </div>
              <Link
                onClick={() => {
                  setMobileOpen(false);
                  setPhotoAlert({ type: '', text: '' });
                }}
                id="view_profile_button"
                className="inline-block w-full px-4 py-2 mb-0 font-bold text-center text-black uppercase transition-all ease-in bg-white border-0 rounded-lg leading-pro text-xs"
                data-bs-toggle="modal"
                data-bs-target="#admin_profile"
                to="#"
              >
                View Profile
              </Link>
            </div>
          </div>

          <button
            type="button"
            className="inline-block w-full px-6 py-3 my-4 font-bold text-center uppercase align-middle transition-all ease-in rounded-lg select-none"
            style={{ marginBottom: 0, marginTop: 12 }}
            onClick={logout}
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Admin Profile Modal */}
      <div className="modal fade" id="admin_profile" tabIndex="-1" aria-labelledby="adminProfileTitle" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h1 className="modal-title fs-5" id="adminProfileTitle">Admin Profile</h1>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div className="modal-body">
              {photoAlert.text && (
                <div
                  role="alert"
                  style={{
                    padding: '10px 14px',
                    borderRadius: 10,
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    marginBottom: 16,
                    background: photoAlert.type === 'success' ? '#d1fae5' : '#fee2e2',
                    color: photoAlert.type === 'success' ? '#065f46' : '#991b1b',
                  }}
                >
                  {photoAlert.text}
                </div>
              )}

              <div className="profile-card">
                <div className="profile-card-header" style={{ textAlign: 'center' }}>
                  <img
                    src={avatarSrc}
                    alt="Admin avatar"
                    style={{
                      width: 96,
                      height: 96,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '3px solid rgba(255,255,255,0.5)',
                      margin: '0 auto 12px',
                      display: 'block',
                      background: 'rgba(255,255,255,0.12)',
                    }}
                  />
                  <h2 className="profile-card-title">{state.admin_name}</h2>
                  <span className="profile-card-email">{state.admin_email || 'Hostel Administrator'}</span>
                </div>
                <div className="profile-card-body">
                  <ul className="profile-card-details">
                    <li className="profile-card-details-item">
                      <span className="profile-card-details-label">Hostel</span>
                      <span className="profile-card-details-value">Amarkantak Boys Hostel</span>
                    </li>
                    <li className="profile-card-details-item">
                      <span className="profile-card-details-label">Role</span>
                      <span className="profile-card-details-value" style={{ textTransform: 'capitalize' }}>{state.admin_role || 'Admin'}</span>
                    </li>
                  </ul>

                  <div style={{ marginTop: 18, textAlign: 'center' }}>
                    <label
                      htmlFor="admin-photo-upload"
                      className="auth-btn"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginTop: 0,
                        cursor: uploadingPhoto ? 'not-allowed' : 'pointer',
                        opacity: uploadingPhoto ? 0.7 : 1,
                      }}
                    >
                      {uploadingPhoto ? 'Uploading...' : 'Upload Profile Photo'}
                    </label>
                    <input
                      id="admin-photo-upload"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      disabled={uploadingPhoto}
                      onChange={handleAdminPhotoUpload}
                      style={{ display: 'none' }}
                    />
                    <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: 8 }}>
                      PNG, JPG, or WebP · Max 5 MB
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
