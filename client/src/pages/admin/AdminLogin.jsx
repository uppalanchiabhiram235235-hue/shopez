import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

const AdminLogin = () => {
  const { adminLogin, error, isAdmin, loading } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (isAdmin) {
      navigate('/admin');
    }
  }, [isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!email || !password) {
      setValidationError('All credentials are required.');
      return;
    }

    const result = await adminLogin(email, password);
    if (result.success) {
      navigate('/admin');
    }
  };

  return (
    <div className="container" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '40px 20px'
    }}>
      <div className="glass-card fade-in" style={{
        width: '100%',
        maxWidth: '420px',
        padding: '50px 30px',
        textAlign: 'center',
        background: 'var(--bg-glass)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-lg)'
      }}>
        
        <div style={{
          background: 'rgba(217, 70, 239, 0.15)',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px',
          color: 'var(--secondary)'
        }}>
          <ShieldAlert size={28} />
        </div>

        <h1 style={{
          fontSize: '1.8rem',
          fontFamily: 'var(--font-heading)',
          fontWeight: 700,
          marginBottom: '8px'
        }}>
          Admin Portal
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '30px' }}>
          Please sign in to access settings and analytics
        </p>

        {validationError && (
          <div className="form-error" style={{
            background: 'var(--error-light)',
            padding: '10px',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '20px',
            fontSize: '0.85rem'
          }}>
            {validationError}
          </div>
        )}

        {error && (
          <div className="form-error" style={{
            background: 'var(--error-light)',
            padding: '10px',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '20px',
            fontSize: '0.85rem'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Admin Email</label>
            <input
              id="email"
              type="email"
              placeholder="admin@shopez.com"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: '25px' }}>
            <label className="form-label" htmlFor="password">Secret Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '12px',
              fontSize: '1rem',
              background: 'var(--accent-gradient-hover)',
              marginBottom: '20px'
            }}
          >
            {loading ? 'Authorizing Portal...' : 'Access Dashboard'}
          </button>
        </form>

        <Link to="/" style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Cancel and Return to Catalog
        </Link>
      </div>
    </div>
  );
};

export default AdminLogin;
