import React, { useState, useEffect, useRef } from 'react';
import { db } from '../services/db';
import './Login.css';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const cardRef = useRef(null);
  const containerRef = useRef(null);
  const particleContainerRef = useRef(null);

  // Check auto-login / remember me
  useEffect(() => {
    const checkRememberMe = async () => {
      const savedToken = localStorage.getItem('remember_token');
      const savedUser = localStorage.getItem('remember_user');
      
      if (savedToken && savedUser) {
        // In a real app we'd verify the token against the DB here
        // For now, if we have a token, we just log them in
        onLogin({ username: savedUser });
      }
    };
    checkRememberMe();
  }, [onLogin]);

  // Generate Particles
  useEffect(() => {
    if (!particleContainerRef.current) return;
    
    const particleCount = 25;
    const container = particleContainerRef.current;
    
    // Clear existing
    container.innerHTML = '';
    
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.classList.add('flying-orb');

      const size = Math.random() * 6 + 2;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.left = `${Math.random() * 100}vw`;

      const duration = Math.random() * 10 + 10;
      const delay = Math.random() * 10;
      particle.style.animationDuration = `${duration}s`;
      particle.style.animationDelay = `${delay}s`;

      const isCyan = Math.random() > 0.5;
      const color = isCyan ? 'var(--cyan-primary)' : 'var(--purple-accent)';
      particle.style.backgroundColor = color;
      particle.style.boxShadow = `0 0 ${size * 2}px ${color}`;

      container.appendChild(particle);
    }
  }, []);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const xAxis = (window.innerWidth / 2 - e.pageX) / 30;
    const yAxis = (window.innerHeight / 2 - e.pageY) / 30;
    cardRef.current.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = `rotateY(0deg) rotateX(0deg)`;
    cardRef.current.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)';
  };

  const handleMouseEnter = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transition = 'none';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please enter both username and password.');
      return;
    }
    setLoading(true);
    setError('');
    
    try {
      const res = await db.login(username, password);
      if (res.status === 'ok') {
        if (rememberMe) {
          localStorage.setItem('remember_token', 'desktop-session-' + Date.now());
          localStorage.setItem('remember_user', res.user.username);
        } else {
          localStorage.removeItem('remember_token');
          localStorage.removeItem('remember_user');
        }
        onLogin(res.user);
      } else {
        setError(res.message || 'Invalid credentials');
      }
    } catch (err) {
      setError('Login failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="login-page-container"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
    >
      <div className="background-container"></div>
      <div className="ambient-orb"></div>
      <div className="particles-container" ref={particleContainerRef}></div>
      <div className="noise-overlay"></div>

      <div className="login-card" ref={cardRef}>
        <div className="login-header">
          <h1>SHIVAM</h1>
          <p>Secure Access Portal</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <input 
              type="text" 
              name="username" 
              className="input-field" 
              placeholder="Username" 
              required 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <svg className="input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>

          <div className="input-group">
            <input 
              type={showPassword ? "text" : "password"}
              name="password" 
              className="input-field" 
              placeholder="Password" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <svg className="input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>

            <svg 
              className="toggle-password" 
              width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                color: showPassword ? 'var(--cyan-primary)' : 'rgba(255, 255, 255, 0.4)',
                filter: showPassword ? 'drop-shadow(0 0 8px var(--cyan-primary))' : 'none'
              }}
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
          </div>

          <div className="actions">
            <label className="remember-me">
              <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
              <span className="toggle-switch"></span>
              <span>Remember Me</span>
            </label>
            <a href="#" className="forgot-link">Forgot Password?</a>
          </div>

          <button type="submit" className="btn-login" disabled={loading}>
            {loading ? 'AUTHENTICATING...' : 'INITIALIZE SECURE LOGIN'}
          </button>

          {error && (
            <ul className="error-list" style={{ marginTop: '20px' }}>
              <li>{error}</li>
            </ul>
          )}

          <div className="divider">
            <span>OR AUTHENTICATE VIA</span>
          </div>

          <button type="button" className="btn-google">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M23.52 12.29C23.52 11.43 23.44 10.61 23.3 9.82H12V14.51H18.47C18.18 15.99 17.34 17.25 16.08 18.1L19.95 21.1C22.2 19.01 23.52 15.92 23.52 12.29Z" fill="#4285F4" />
              <path d="M12 24C15.24 24 17.96 22.92 19.95 21.1L16.08 18.1C15 18.82 13.62 19.24 12 19.24C8.87 19.24 6.22 17.13 5.27 14.29L1.27 17.38C3.26 21.34 7.36 24 12 24Z" fill="#34A853" />
              <path d="M5.27 14.29C5.03 13.56 4.89 12.79 4.89 12C4.89 11.21 5.03 10.44 5.27 9.71L1.27 6.62C0.46 8.22 0 10.06 0 12C0 13.94 0.46 15.78 1.27 17.38L5.27 14.29Z" fill="#FBBC05" />
              <path d="M12 4.76C13.77 4.76 15.35 5.36 16.6 6.55L19.99 3.16C17.95 1.26 15.23 0 12 0C7.36 0 3.26 2.66 1.27 6.62L5.27 9.71C6.22 6.87 8.87 4.76 12 4.76Z" fill="#EA4335" />
            </svg>
            Google Workspace
          </button>
        </form>
      </div>

      <div className="passkey-container" title="Use Security Key">
        <div className="passkey-icon-wrapper">
          <svg className="passkey-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            <circle cx="12" cy="11" r="3"></circle>
          </svg>
        </div>
        <span className="passkey-label">Passkey</span>
      </div>
    </div>
  );
}
