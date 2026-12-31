import React, { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import noteContext from '../context/noteContext';
import logoImg from './static/abh-rocket.jpg';
import campusImg from './static/cit-campus.jpg';
import sportsImg from './static/cit-sports.jpg';
import culturalImg from './static/cultural1.png';
import plantationImg from './static/cit-plantation.jpg';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded';
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded';
import CampaignRoundedIcon from '@mui/icons-material/CampaignRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import PhoneAndroidRoundedIcon from '@mui/icons-material/PhoneAndroidRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import SecurityRoundedIcon from '@mui/icons-material/SecurityRounded';

export const Landing = () => {
  const { state, dispatch } = useContext(noteContext);
  const navigate = useNavigate();
  const [notices, setNotices] = useState([]);
  const [scrolled, setScrolled] = useState(false);

  const isAdmin = Boolean(localStorage.getItem('admintoken'));
  const isStudent = Boolean(localStorage.getItem('token'));

  useEffect(() => {
    dispatch({ type: 'UPDATE_VALUE', payload: false });
    dispatch({ type: 'UPDATE_AVALUE', payload: false });

    const fetchNotices = async () => {
      try {
        const res = await fetch(`${state.apiBase}/api/an/all`);
        const json = await res.json();
        if (json.response && Array.isArray(json.announcements)) {
          setNotices(json.announcements.slice(0, 4));
        }
      } catch (err) {
        // Public landing works gracefully even if backend is waking up
      }
    };
    fetchNotices();

    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const facilities = [
    {
      icon: <QrCode2RoundedIcon />,
      title: 'Digital QR Gate Pass',
      desc: 'Apply for leave online, download your verified QR token, and track real-time Out and In timestamps at the gate.',
      chip: 'kpi-chip-teal'
    },
    {
      icon: <VerifiedUserRoundedIcon />,
      title: 'AI Face Attendance',
      desc: 'Fast anti-spoof selfie verification synced with an interactive monthly attendance calendar in IST.',
      chip: 'kpi-chip-emerald'
    },
    {
      icon: <RestaurantRoundedIcon />,
      title: 'Live Mess Ledger',
      desc: 'Transparent monthly balance tracking with used, remaining, and total credits updated directly by the hostel office.',
      chip: 'kpi-chip-amber'
    },
    {
      icon: <CampaignRoundedIcon />,
      title: 'Official Notice Board',
      desc: 'Instant announcements on mess timings, maintenance schedules, cultural meets, and important circulars.',
      chip: 'kpi-chip-teal'
    },
    {
      icon: <SupportAgentRoundedIcon />,
      title: 'Issue & Complaint Desk',
      desc: 'Raise maintenance, electrical, plumbing, or room issues in seconds and monitor resolution status online.',
      chip: 'kpi-chip-danger'
    },
    {
      icon: <PhoneAndroidRoundedIcon />,
      title: 'Installable Mobile App',
      desc: 'Add Amarkantak Boys Hostel directly to your phone home screen as a lightweight Progressive Web App.',
      chip: 'kpi-chip-emerald'
    }
  ];

  const badgeMap = {
    Urgent: { bg: '#fee2e2', color: '#991b1b', border: '#ef4444' },
    Mess: { bg: '#fef3c7', color: '#92400e', border: '#f59e0b' },
    Event: { bg: '#f0fdfa', color: '#0f766e', border: '#0f766e' },
    Maintenance: { bg: '#e0f2fe', color: '#075985', border: '#0ea5e9' },
    General: { bg: '#f1f5f9', color: '#334155', border: '#64748b' }
  };

  return (
    <div className="land-page">
      {/* Sticky Top Navbar */}
      <header className={`land-nav ${scrolled ? 'land-nav-scrolled' : ''}`}>
        <div className="land-container land-nav-inner">
          <Link to="/" className="land-brand">
            <img src={logoImg} alt="ABH Logo" className="land-brand-logo" />
            <div>
              <div className="land-brand-title">Amarkantak Boys Hostel</div>
              <div className="land-brand-sub">Chhattisgarh Institute of Technology</div>
            </div>
          </Link>

          <nav className="land-nav-links">
            <a href="#facilities">Facilities</a>
            <a href="#campus">Campus Life</a>
            <a href="#notices">Notices</a>
            <a href="#info">Guidelines</a>
          </nav>

          <div className="land-nav-actions">
            {isAdmin || isStudent ? (
              <button
                type="button"
                className="land-btn land-btn-primary"
                onClick={() => navigate(isAdmin ? '/adminhome' : '/home')}
              >
                Dashboard <ArrowForwardRoundedIcon sx={{ fontSize: 17 }} />
              </button>
            ) : (
              <>
                <Link to="/signin" className="land-btn land-btn-ghost">Sign In</Link>
                <Link to="/signup" className="land-btn land-btn-primary">Register</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="land-hero">
        <div className="land-container land-hero-grid">
          <div className="land-hero-copy">
            <div className="land-eyebrow">
              <SecurityRoundedIcon sx={{ fontSize: 14 }} />
              Official Digital Residence Portal
            </div>
            <h1 className="land-hero-title">
              Modern student living at <span>Amarkantak Boys Hostel</span>.
            </h1>
            <p className="land-hero-desc">
              A disciplined, comfortable, and digitally managed hostel campus for the students of Chhattisgarh Institute of Technology — uniting room allotment, QR gate passes, attendance, mess billing, and notices in one seamless portal.
            </p>
            <div className="land-hero-ctas">
              {isAdmin || isStudent ? (
                <button
                  type="button"
                  className="land-btn land-btn-primary land-btn-lg"
                  onClick={() => navigate(isAdmin ? '/adminhome' : '/home')}
                >
                  Open Dashboard <ArrowForwardRoundedIcon sx={{ fontSize: 19 }} />
                </button>
              ) : (
                <>
                  <Link to="/signin" className="land-btn land-btn-primary land-btn-lg">
                    Student &amp; Warden Sign In <ArrowForwardRoundedIcon sx={{ fontSize: 19 }} />
                  </Link>
                  <Link to="/signup" className="land-btn land-btn-outline land-btn-lg">
                    New Student Registration
                  </Link>
                </>
              )}
            </div>
            <div className="land-hero-trust">
              <span><LocationOnRoundedIcon sx={{ fontSize: 16 }} /> CIT Campus, Amarkantak Block</span>
              <span><AccessTimeRoundedIcon sx={{ fontSize: 16 }} /> Gate Entry Timing: Before 8:00 PM</span>
            </div>
          </div>

          <div className="land-hero-media">
            <div className="land-hero-frame">
              <img src={campusImg} alt="Chhattisgarh Institute of Technology Campus" />
            </div>
            <div className="land-floating-card land-float-bottom">
              <div className="land-float-dot"></div>
              <div>
                <div className="land-float-title">ABH Residence Portal</div>
                <div className="land-float-sub">Room Booking · Gate Pass · Mess · Notices</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="land-stats-wrap">
        <div className="land-container land-stats-grid">
          <div className="land-stat">
            <div className="land-stat-val">90</div>
            <div className="land-stat-lbl">Hostel Rooms</div>
          </div>
          <div className="land-stat">
            <div className="land-stat-val">3</div>
            <div className="land-stat-lbl">Residential Floors</div>
          </div>
          <div className="land-stat">
            <div className="land-stat-val">24×7</div>
            <div className="land-stat-lbl">Digital Gate Tracking</div>
          </div>
          <div className="land-stat">
            <div className="land-stat-val">100%</div>
            <div className="land-stat-lbl">Paperless Workflows</div>
          </div>
        </div>
      </section>

      {/* Facilities Section */}
      <section id="facilities" className="land-section">
        <div className="land-container">
          <div className="land-section-head">
            <div className="land-eyebrow-dark">Campus Features</div>
            <h2 className="land-section-title">Everything a resident needs, managed digitally</h2>
            <p className="land-section-sub">
              Built for transparency between students, hostel staff, and wardens with real-time updates and mobile accessibility.
            </p>
          </div>

          <div className="land-feature-grid">
            {facilities.map((f) => (
              <div key={f.title} className="land-feature-card">
                <div className={`land-feature-icon ${f.chip}`}>{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Campus Gallery */}
      <section id="campus" className="land-section land-section-alt">
        <div className="land-container">
          <div className="land-section-head">
            <div className="land-eyebrow-dark">Campus Life</div>
            <h2 className="land-section-title">Life at CIT &amp; Amarkantak Boys Hostel</h2>
            <p className="land-section-sub">
              A vibrant environment balancing academics, sports, sustainability drives, and cultural celebrations.
            </p>
          </div>

          <div className="land-gallery-grid">
            <figure className="land-gallery-item land-gallery-wide">
              <img src={campusImg} alt="CIT Main Campus" />
              <figcaption>Main Academic Campus — Chhattisgarh Institute of Technology</figcaption>
            </figure>
            <figure className="land-gallery-item">
              <img src={sportsImg} alt="Annual Sports Meet" />
              <figcaption>Annual Sports Meet &amp; Athletics</figcaption>
            </figure>
            <figure className="land-gallery-item">
              <img src={plantationImg} alt="Green Campus Plantation Drive" />
              <figcaption>Green Campus Plantation Initiative</figcaption>
            </figure>
            <figure className="land-gallery-item land-gallery-wide">
              <img src={culturalImg} alt="Campus Celebrations" />
              <figcaption>Community Gatherings &amp; Institute Celebrations</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Live Public Notices */}
      <section id="notices" className="land-section">
        <div className="land-container">
          <div className="land-section-head land-section-head-row">
            <div>
              <div className="land-eyebrow-dark">Notice Board</div>
              <h2 className="land-section-title">Latest Hostel Announcements</h2>
            </div>
            <Link to="/signin" className="land-btn land-btn-outline">
              Sign in for full dashboard
            </Link>
          </div>

          {notices.length === 0 ? (
            <div className="land-notice-empty">
              Official notices and circulars posted by the hostel warden appear here live. Sign in to view your personalized resident dashboard.
            </div>
          ) : (
            <div className="land-notice-grid">
              {notices.map((n) => {
                const st = badgeMap[n.category] || badgeMap.General;
                return (
                  <article key={n._id} className="land-notice-card" style={{ borderLeftColor: st.border }}>
                    <div className="land-notice-top">
                      <h3>{n.title}</h3>
                      <span style={{ background: st.bg, color: st.color }}>{n.category}</span>
                    </div>
                    <p>{n.message}</p>
                    {n.date && (
                      <div className="land-notice-date">
                        {new Date(n.date).toLocaleDateString('en-IN', {
                          timeZone: 'Asia/Kolkata',
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Guidelines / CTA Band */}
      <section id="info" className="land-cta-band">
        <div className="land-container land-cta-inner">
          <div>
            <h2>Ready to access your hostel account?</h2>
            <p>
              Residents can book rooms, apply for QR leave passes, check mess balances, and mark attendance from any device.
            </p>
          </div>
          <div className="land-cta-actions">
            <Link to="/signin" className="land-btn land-btn-light land-btn-lg">
              Sign In to Portal
            </Link>
            <Link to="/signup" className="land-btn land-btn-outline-light land-btn-lg">
              Create Student Account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="land-footer">
        <div className="land-container land-footer-grid">
          <div>
            <div className="land-brand" style={{ marginBottom: 10 }}>
              <img src={logoImg} alt="ABH Logo" className="land-brand-logo" />
              <div>
                <div className="land-brand-title" style={{ color: '#fff' }}>Amarkantak Boys Hostel</div>
                <div className="land-brand-sub" style={{ color: '#5eead4' }}>Chhattisgarh Institute of Technology</div>
              </div>
            </div>
            <p className="land-footer-desc">
              Official digital hostel management platform for residents and hostel administration.
            </p>
          </div>

          <div className="land-footer-col">
            <h4>Quick Links</h4>
            <a href="#facilities">Facilities</a>
            <a href="#campus">Campus Life</a>
            <a href="#notices">Notices</a>
          </div>

          <div className="land-footer-col">
            <h4>Portal Access</h4>
            <Link to="/signin">Student &amp; Warden Sign In</Link>
            <Link to="/signup">New Student Registration</Link>
          </div>

          <div className="land-footer-col">
            <h4>Hostel Timings</h4>
            <span>Gate Return: Before 8:00 PM</span>
            <span>Warden Desk: Office Hours</span>
            <span>Support: Raise ticket via portal</span>
          </div>
        </div>
        <div className="land-container land-footer-bottom">
          <span>© {new Date().getFullYear()} Amarkantak Boys Hostel (ABH). All rights reserved.</span>
          <span>Secure Residence Portal</span>
        </div>
      </footer>
    </div>
  );
};
