import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import QrCodeRoundedIcon from '@mui/icons-material/QrCodeRounded';
import CrisisAlertRoundedIcon from '@mui/icons-material/CrisisAlertRounded';
import MoveToInboxRoundedIcon from '@mui/icons-material/MoveToInboxRounded';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CampaignRoundedIcon from '@mui/icons-material/CampaignRounded';
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded';

const STUDENT_TABS = [
  { to: '/home', match: ['/', '/home'], label: 'Home', Icon: HomeRoundedIcon },
  { to: '/vichla', match: ['/vichla'], label: 'Pass', Icon: QrCodeRoundedIcon },
  { to: '/complains', match: ['/complains'], label: 'Issues', Icon: CrisisAlertRoundedIcon },
  { to: '/attendance', match: ['/attendance'], label: 'Attend', Icon: MoveToInboxRoundedIcon },
  { to: '/temp', match: ['/temp'], label: 'Feedback', Icon: CalendarMonthIcon },
];

const ADMIN_TABS = [
  { to: '/adminhome', match: ['/adminhome'], label: 'Home', Icon: HomeRoundedIcon },
  { to: '/adminpasses', match: ['/adminpasses'], label: 'Passes', Icon: QrCodeRoundedIcon },
  { to: '/admincomplains', match: ['/admincomplains'], label: 'Issues', Icon: CrisisAlertRoundedIcon },
  { to: '/adminmess', match: ['/adminmess'], label: 'Mess', Icon: RestaurantRoundedIcon },
  { to: '/adminannouncements', match: ['/adminannouncements'], label: 'Notices', Icon: CampaignRoundedIcon },
];

export const MobileBottomNav = ({ isAdmin = false }) => {
  const { pathname } = useLocation();
  const path = pathname.toLowerCase();
  const tabs = isAdmin ? ADMIN_TABS : STUDENT_TABS;

  return (
    <nav className="mobile-bottom-nav" aria-label={isAdmin ? 'Admin mobile navigation' : 'Student mobile navigation'}>
      {tabs.map(({ to, match, label, Icon }) => {
        const active = match.includes(path);
        return (
          <Link
            key={to}
            to={to}
            className={`mobile-bottom-tab ${active ? 'active-tab' : ''}`}
          >
            <Icon className="mobile-bottom-icon" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
