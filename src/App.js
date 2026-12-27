import './App.css';
import './sidebar.css';
import './tsidebar.css';
import './gp.css';
import './acp.css';
import './index.css';
import './modern.css';
import React from 'react';

import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation
} from "react-router-dom";

import {About} from './components/about'
import {Home} from './components/home'
import {Vichla} from './components/vichla'
import {Signup} from './components/signup'
import {Signin} from './components/signin'
import {Adminhome} from './components/adminhome'
import {Adminattendance} from './components/adminattendance'
import {Admincomplains} from './components/admincomplains'
import {Adminpasses} from './components/adminpasses'
import {Adminfeedback} from './components/adminfeedback'
import {Adminannouncements} from './components/adminannouncements'
import {Adminmess} from './components/adminmess'
import {Adminsidebar} from './components/adminsidebar'
import {Temp} from './components/temp'
import {Complains} from './components/complains'
import {Attendance} from './components/attendance'

import { Tsidebar } from './components/tsidebar';
import { InstallAppBanner } from './components/InstallAppBanner';
import { MobileBottomNav } from './components/MobileBottomNav';
import NoteState from './context/noteState'

const AUTH_ROUTES = ['/signin', '/signup', '/adminsignin'];
const ADMIN_ROUTES = ['/adminhome', '/adminattendance', '/admincomplains', '/adminpasses', '/adminfeedback', '/adminannouncements', '/adminmess'];

function AppShell() {
  const location = useLocation();
  const path = location.pathname.toLowerCase();
  const isAuthPage = AUTH_ROUTES.includes(path);
  const isAdminPage = ADMIN_ROUTES.includes(path);

  if (isAuthPage) {
    return (
      <div className="auth-shell">
        <Routes>
          <Route exact path="/signup" element={<Signup/>}/>
          <Route exact path="/signin" element={<Signin/>}/>
          <Route exact path="/adminsignin" element={<Navigate to="/signin" replace/>}/>
        </Routes>
        <InstallAppBanner/>
      </div>
    );
  }

  return (
    <div className="d-flex justify-content-center app-shell">
      {isAdminPage ? <Adminsidebar/> : <Tsidebar/>}
      <div className={`appkiauto ${isAdminPage ? '' : 'has-mobile-nav'}`} style={{overflow:"auto"}}>
        <Routes>
          <Route exact path="/" element={<Home/>}/>
          <Route exact path="/home" element={<Home/>}/>
          <Route exact path="/vichla" element={<Vichla/>}/>
          <Route exact path="/complains" element={<Complains/>}/>
          <Route path="/about" element={<About/>}/>
          <Route path="/temp" element={<Temp/>}/>
          <Route path="/attendance" element={<Attendance/>}/>
          <Route exact path="/adminhome" element={<Adminhome/>}/>
          <Route exact path="/adminattendance" element={<Adminattendance/>}/>
          <Route exact path="/admincomplains" element={<Admincomplains/>}/>
          <Route exact path="/adminpasses" element={<Adminpasses/>}/>
          <Route exact path="/adminfeedback" element={<Adminfeedback/>}/>
          <Route exact path="/adminannouncements" element={<Adminannouncements/>}/>
          <Route exact path="/adminmess" element={<Adminmess/>}/>
        </Routes>
      </div>
      {!isAdminPage && <MobileBottomNav/>}
      <InstallAppBanner/>
    </div>
  );
}

function App() {
  return (
    <div className="App">
      <NoteState>
        <Router>
          <AppShell/>
        </Router>
      </NoteState>
    </div>
  );
}

export default App;
