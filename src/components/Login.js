import React, { useState } from 'react';
import './Login.css';

const DUMMY_CREDENTIALS = {
  username: 'admin',
  password: 'admin123',
};

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simulate API call delay
    setTimeout(() => {
      if (
        username === DUMMY_CREDENTIALS.username &&
        password === DUMMY_CREDENTIALS.password
      ) {
        onLogin({ username, name: 'Admin User', role: 'Manager' });
      } else {
        setError('Invalid username or password. Try admin / admin123');
      }
      setLoading(false);
    }, 800);
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="ice-cream-deco deco-1">🍦</div>
        <div className="ice-cream-deco deco-2">🍨</div>
        <div className="ice-cream-deco deco-3">🍧</div>
        <div className="ice-cream-deco deco-4">🍦</div>
      </div>

      <div className="login-card">
        <div className="login-header">
          <div className="logo-circle">🎪</div>
          <h1>Good Luck</h1>
          <p className="login-tagline">events made special</p>
          <p>Management System</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? <span className="spinner"></span> : 'Sign In'}
          </button>
        </form>

        <div className="login-hint">
          <span>Demo: </span>admin / admin123
        </div>
      </div>
    </div>
  );
}

export default Login;
