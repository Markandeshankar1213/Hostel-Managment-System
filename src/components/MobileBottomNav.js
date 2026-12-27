import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import QrCodeRoundedIcon from '@mui/icons-material/QrCodeRounded';
import CrisisAlertRoundedIcon from '@mui/icons-material/CrisisAlertRounded';
import MoveToInboxRoundedIcon from '@mui/icons-material/MoveToInboxRounded';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

const STUDENT_TABS = [
  { to: '/home', match: ['/', '/home'], label: 'Home', Icon: HomeRoundedIcon },
  { to: '/vichla', match: ['/vichla'], label: 'Pass', Icon: QrCodeRoundedIcon },
  { to: '/complains', match: ['/complains'], label: 'Issues', Icon: CrisisAlertRoundedIcon },
  { to: '/attendance', match: ['/attendance'], label: 'Attend', Icon: MoveToInboxRoundedIcon },
  { to: '/temp', match: ['/temp'], label: 'Feedback', Icon: CalendarMonthIcon },
];

export const MobileBottomNav = () => {
  const { pathname } = useLocation();
  const path = pathname.toLowerCase();

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {STUDENT_TABS.map(({ to, match, label, Icon }) => {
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
