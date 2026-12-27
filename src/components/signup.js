import React, { useEffect, useContext, useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
import noteContext from '../context/noteContext';

export const Signup = () => {
  const { state, dispatch } = useContext(noteContext);
  const [alertstate, setalertstate] = useState("secondary");
  const [alertdisplay, setalertdisplay] = useState("displaynone");
  const [alertText, setalertText] = useState("");
  const [email_input, setemail_input] = useState("");
  const [name_input, setname_input] = useState("");
  const [password_input, setpassword_input] = useState("");
  const [mobile_input, setmobile_input] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem('token')) {
      navigate("/home");
    } else {
      dispatch({ type: 'UPDATE_VALUE', payload: false });
      dispatch({ type: 'UPDATE_AVALUE', payload: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlesubmit = async (e) => {
    e.preventDefault();
    setalertdisplay('displaynone');
    setLoading(true);
    try {
      const response = await fetch(`http://${state.backend}:${state.port}/api/auth/createuser`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email_input,
          password: password_input,
          mobile: mobile_input,
          name: name_input
        })
      });
      const json = await response.json();
      if (json.response) {
        setalertstate('success');
        setalertText(json.message);
        setalertdisplay("");
      } else {
        setalertstate('danger');
        setalertText(json.message || "Signup failed.");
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
            <h1>Create your account</h1>
            <p>Register as a hostel student to get started</p>
          </div>

          <div
            className={`${alertdisplay} alert alert-${alertstate} auth-alert`}
            id="loginalert"
            role="alert"
          >
            {alertText}
          </div>

          <form className="auth-form" onSubmit={handlesubmit}>
            <div className="auth-field">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                name="name"
                id="name"
                placeholder="Enter your full name"
                value={name_input}
                onChange={(e) => setname_input(e.target.value)}
                minLength={3}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                name="email"
                id="email"
                placeholder="Enter your email"
                value={email_input}
                onChange={(e) => setemail_input(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="mobile">Mobile Number</label>
              <input
                type="tel"
                name="mobile"
                id="mobile"
                placeholder="Enter your mobile number"
                value={mobile_input}
                onChange={(e) => setmobile_input(e.target.value)}
                minLength={10}
                maxLength={15}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                name="password"
                id="password"
                placeholder="Minimum 5 characters"
                value={password_input}
                onChange={(e) => setpassword_input(e.target.value)}
                minLength={5}
                required
              />
            </div>

            <button type="submit" id="signup_submit" className="auth-btn" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
            </button>

            <div className="auth-links">
              <p>
                Already have an account? <Link to="/signin">Sign in</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
