import React, { useEffect, useContext, useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
import noteContext from '../context/noteContext';

export const Signin = () => {
  const { state, dispatch } = useContext(noteContext);
  const [alertstate, setalertstate] = useState("secondary");
  const [alertdisplay, setalertdisplay] = useState("displaynone");
  const [alertText, setalertText] = useState("");
  const [email_input, setemail_input] = useState("");
  const [password_input, setpassword_input] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem('admintoken')) {
      navigate("/adminhome");
    } else if (localStorage.getItem('token')) {
      navigate("/home");
    } else {
      dispatch({ type: 'UPDATE_NAME', payload: "User" });
      dispatch({ type: 'UPDATE_room', payload: 0 });
      dispatch({ type: 'UPDATE_photo_url', payload: `vec2.jpg` });
      dispatch({ type: 'UPDATE_VALUE', payload: false });
      dispatch({ type: 'UPDATE_AVALUE', payload: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handle = async (e) => {
    e.preventDefault();
    setalertdisplay('displaynone');
    setLoading(true);
    try {
      const response = await fetch(`http://${state.backend}:${state.port}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email_input, password: password_input })
      });
      const json = await response.json();
      if (json.response) {
        setalertstate('success');
        setalertText(json.message);
        setalertdisplay("");
        if (json.role === 'admin') {
          localStorage.removeItem('token');
          localStorage.removeItem('room_no');
          localStorage.setItem('admintoken', json.jwtData);
          dispatch({ type: 'UPDATE_VALUE', payload: false });
          dispatch({ type: 'UPDATE_AVALUE', payload: true });
          navigate("/adminhome");
        } else {
          localStorage.removeItem('admintoken');
          localStorage.setItem('token', json.jwtData);
          dispatch({ type: 'UPDATE_VALUE', payload: true });
          dispatch({ type: 'UPDATE_AVALUE', payload: false });
          navigate("/home");
        }
      } else {
        setalertstate('danger');
        setalertText(json.message || "Login failed.");
        setalertdisplay("");
      }
    } catch (err) {
      setalertstate('danger');
      setalertText("Cannot connect to backend server (port 5000).");
      setalertdisplay("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page auth-page-student">
      <div className="auth-container">
        <div className="auth-brand">
          <div className="auth-brand-icon">H</div>
          <span>Amarkantak Boys Hostel</span>
        </div>

        <div className="auth-card">
          <div className="auth-card-header">
            <h1>Welcome back</h1>
            <p>Sign in with your  account</p>
          </div>

          <div
            className={`${alertdisplay} alert alert-${alertstate} auth-alert`}
            id="loginalert"
            role="alert"
          >
            {alertText}
          </div>

          <form className="auth-form" onSubmit={handle}>
            <div className="auth-field">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                name="email"
                id="email"
                placeholder="Enter your email"
                required
                value={email_input}
                onChange={(e) => setemail_input(e.target.value)}
              />
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                name="password"
                id="password"
                placeholder="Enter your password"
                required
                value={password_input}
                onChange={(e) => setpassword_input(e.target.value)}
              />
            </div>

            <button type="submit" id="sigin_submit" className="auth-btn" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </button>

            <div className="auth-links">
              <p>
                Don&apos;t have an account yet? <Link to="/signup">Sign up</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
