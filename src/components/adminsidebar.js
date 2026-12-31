import React, { useState,useEffect,useContext } from "react";
import noteContext from '../context/noteContext'

import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useNavigate,
  useLocation
} from "react-router-dom";
import plogo from './static/abh-rocket.jpg';
import vec2 from './static/vec2.jpg';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import QrCodeRoundedIcon from '@mui/icons-material/QrCodeRounded';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import MoveToInboxRoundedIcon from '@mui/icons-material/MoveToInboxRounded';
import CrisisAlertRoundedIcon from '@mui/icons-material/CrisisAlertRounded';
import CampaignRoundedIcon from '@mui/icons-material/CampaignRounded';
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded';
import { height } from "@mui/system";
import axios from 'axios'

let number=1;
export const HandleClick = (event, param) => {

  let ele=document.getElementById('sideid')
  if(number)
 { number=0;

ele.classList.add('collapsi')
ele.classList.add('kaguya')
}
  else{ number =1;
    ele.classList.remove('collapsi')
    ele.classList.remove('kaguya')
  }
  console.log(number)
 
};




export const Adminsidebar = () => {
  const location = useLocation();
  const p = location.pathname;
  const isact = p === '/adminpasses' ? 2 : p === '/adminfeedback' ? 3 : p === '/admincomplains' ? 4 : p === '/adminattendance' ? 5 : p === '/adminannouncements' ? 6 : p === '/adminmess' ? 7 : 1;
  const [mobileOpen, setMobileOpen] = useState(false);
  const { state, dispatch } = useContext(noteContext);

  useEffect(() => {
    setMobileOpen(false);
  }, [p]);

  const setact = () => {
    setMobileOpen(false);
  };

  const navigate = useNavigate();
  const logout = async () => {
    localStorage.clear();
    setMobileOpen(false);
    dispatch({ type: 'UPDATE_AVALUE', payload: false });
    navigate("/signin");
  };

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
          <i
            className="absolute top-0 right-0 p-4 opacity-50 cursor-pointer fas fa-times text-slate-400 xl:hidden"
            sidenav-close=""
            aria-hidden="true"
          ></i>
          <Link 
            className="sidebar-brand-link"
            to='/adminhome'
          >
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
              <Link onClick={() => setact(1)}
                className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact===1 && "shadow-soft-xl rounded-lg bg-white"}`}
                to="/adminhome"
              >
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5  ${isact===1 && "bluegrad"}` }>
              
                <HomeRoundedIcon className={`${isact===1?'whitess':'blackss'}`}/>

                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">
                  Home
                </span>
              </Link>
            </li>
            <li className="mt-0.5 w-full" id="leavepassli">
              <Link onClick={() => setact(2)}
                className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact===2 && "shadow-soft-xl rounded-lg bg-white"}`}
                to="/adminpasses"
              >
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5  ${isact===2 && "bluegrad"}` }>
                <QrCodeRoundedIcon className={`${isact===2?'whitess':'blackss'}`}/>
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">
                  Leave Pass
                </span>
              </Link>
            </li>
           
            <li className="mt-0.5 w-full" id="complainsli">
              <Link onClick={() => setact(4)}
                className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact===4 && "shadow-soft-xl rounded-lg bg-white"}`}
                to="/admincomplains"
              >
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5  ${isact===4 && "bluegrad"}` }>
                <CrisisAlertRoundedIcon className={`${isact===4?'whitess':'blackss'}`}/>
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">
                  Complains
                </span>
              </Link>
            </li>
            <li className="mt-0.5 w-full" id="attendanceli">
              <Link onClick={() => setact(5)}
                className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact===5 && "shadow-soft-xl rounded-lg bg-white"}`}
                to="/adminattendance"
              >
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5  ${isact===5 && "bluegrad"}` }>
                <MoveToInboxRoundedIcon className={`${isact===5?'whitess':'blackss'}`}/>
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">
                  Attendance
                </span>
              </Link>
            </li>
            <li className="mt-0.5 w-full" id="feedbackli">
              <Link onClick={() => setact(3)}
                className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact===3 && "shadow-soft-xl rounded-lg bg-white"}`}
                to="/adminfeedback"
              >
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5  ${isact===3 && "bluegrad"}` }>
                <CalendarMonthIcon className={`${isact===3?'whitess':'blackss'}`}/>
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">
                  Feedback
                </span>
              </Link>
            </li>
            <li className="mt-0.5 w-full" id="announcementsli">
              <Link onClick={() => setact(6)}
                className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact===6 && "shadow-soft-xl rounded-lg bg-white"}`}
                to="/adminannouncements"
              >
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5  ${isact===6 && "bluegrad"}` }>
                <CampaignRoundedIcon className={`${isact===6?'whitess':'blackss'}`}/>
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">
                  Announcements
                </span>
              </Link>
            </li>
            <li className="mt-0.5 w-full" id="messli">
              <Link onClick={() => setact(7)}
                className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact===7 && "shadow-soft-xl rounded-lg bg-white"}`}
                to="/adminmess"
              >
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5  ${isact===7 && "bluegrad"}` }>
                <RestaurantRoundedIcon className={`${isact===7?'whitess':'blackss'}`}/>
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">
                  Mess Bills
                </span>
              </Link>
            </li>
            {/* <li>
              <Link to="/about">about</Link>
            </li> */}
            
          </ul>
        </div>
        <div className="sidebar-footer">
          <div sidenav-card="" style={{ padding: '14px', color: '#fff', textAlign: 'left' }}>
            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Admin Panel</div>
            <div style={{ fontSize: '0.76rem', color: '#cbd5e1', marginTop: 2 }}>Hostel Management</div>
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


    
    </>
  );
};
