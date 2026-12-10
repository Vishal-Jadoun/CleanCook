import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import potLogo from '../../assets/pot.svg';
import './Login.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [statusType, setStatusType] = useState('info');

  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [resetStatus, setResetStatus] = useState('info');

  const emailInputRef = useRef(null);
  const forgotEmailRef = useRef(null);

  const { login } = useAuth();
  const navigate = useNavigate();

  // Focus the email field on initial mount without causing extra re-renders.
  useEffect(() => {
    if (!showForgotPassword) {
      emailInputRef.current?.focus();
    } else {
      forgotEmailRef.current?.focus();
    }
  }, [showForgotPassword]);

  function handleSubmit(event) {
    event.preventDefault();

    if (!email.trim() || !password) {
      setStatusType('error');
      setMessage('Please enter both email and password.');
      return;
    }

    if (!email.trim().includes('@')) {
      setStatusType('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setStatusType('error');
      setMessage('Password must be at least 6 characters.');
      return;
    }

    login({ email: email.trim() });
    setStatusType('success');
    setMessage('Signed in successfully! Redirecting to your dashboard...');
    navigate('/dashboard');
  }

  function handleForgotSubmit(event) {
    event.preventDefault();

    if (!resetEmail.trim() || !resetEmail.includes('@')) {
      setResetStatus('error');
      setResetMessage('Please enter a valid email address to reset your password.');
      return;
    }

    setResetStatus('success');
    setResetMessage(
      `Password reset instructions sent to ${resetEmail.trim()}.`
    );
  }

  return (
    <section id="login-page">
      <div className="login-box">
        <div className="logo">
          <img src={potLogo} alt="CleanCook Logo" />
        </div>
        <h1>Clean Cook</h1>
        <p className="auth-subtitle">
          {showForgotPassword
            ? 'Reset your CleanCook password.'
            : 'Welcome back! Sign in to continue.'}
        </p>

        {!showForgotPassword ? (
          <>
            <form onSubmit={handleSubmit} noValidate>
              <div className="input-box">
                <input
                  ref={emailInputRef}
                  id="login-email"
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setMessage('');
                  }}
                  autoComplete="email"
                  aria-label="Email Address"
                  required
                />
              </div>

              <div className="input-box">
                <input
                  id="login-password"
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setMessage('');
                  }}
                  autoComplete="current-password"
                  aria-label="Password"
                  required
                />
              </div>

              <div className="forgot-row">
                <button
                  type="button"
                  className="forgot-link-btn"
                  onClick={() => {
                    setShowForgotPassword(true);
                    setResetEmail(email);
                    setResetMessage('');
                    setMessage('');
                  }}
                >
                  Forgot Password?
                </button>
              </div>

              <button className="login-btn" type="submit">
                Sign In
              </button>
            </form>

            {message && (
              <p
                className={`auth-message ${statusType}`}
                role={statusType === 'error' ? 'alert' : 'status'}
              >
                {message}
              </p>
            )}
          </>
        ) : (
          <div className="forgot-panel">
            <form onSubmit={handleForgotSubmit} noValidate>
              <div className="input-box">
                <input
                  ref={forgotEmailRef}
                  id="forgot-email"
                  type="email"
                  placeholder="Enter your account email"
                  value={resetEmail}
                  onChange={(e) => {
                    setResetEmail(e.target.value);
                    setResetMessage('');
                  }}
                  autoComplete="email"
                  aria-label="Reset Email Address"
                  required
                />
              </div>

              <button className="login-btn" type="submit">
                Send Reset Link
              </button>
            </form>

            {resetMessage && (
              <p
                className={`auth-message ${resetStatus}`}
                role={resetStatus === 'error' ? 'alert' : 'status'}
              >
                {resetMessage}
              </p>
            )}

            <button
              type="button"
              className="back-login-btn"
              onClick={() => {
                setShowForgotPassword(false);
                setResetMessage('');
              }}
            >
              ← Back to Sign In
            </button>
          </div>
        )}

        <div className="signup">
          Don't have an account?{' '}
          <Link to="/signup">Sign up, it's free!</Link>
        </div>
      </div>
    </section>
  );
}

export default Login;
