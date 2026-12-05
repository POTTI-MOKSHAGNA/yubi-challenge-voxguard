import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('admin@voxguard.ai');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister ? { name, email, password } : { email, password };
      const { data } = await api.post(endpoint, payload);
      localStorage.setItem('voxguard_token', data.token);
      localStorage.setItem('voxguard_user', JSON.stringify(data.user));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand" style={{ borderBottom: 'none', padding: 0, marginBottom: 18 }}>
          <div className="brand-logo">VG</div>
          <div>
            <div className="brand-title">VoxGuard</div>
            <div className="brand-sub">Making AI Conversations Safe, Compliant and Accountable</div>
          </div>
        </div>

        <h2 style={{ fontSize: 18, marginBottom: 14 }}>{isRegister ? 'Create Auditor Account' : 'Sign in to Platform'}</h2>

        {error && (
          <div style={{ background: '#fef2f2', color: '#dc2626', padding: '8px 12px', borderRadius: 6, marginBottom: 14, fontSize: 13 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
            {loading ? 'Authenticating...' : isRegister ? 'Register' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-sm"
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => {
              setIsRegister(false);
              setEmail('admin@voxguard.ai');
              setPassword('Admin@123');
            }}
          >
            Demo Admin
          </button>
          <button
            type="button"
            className="btn btn-sm"
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => {
              setIsRegister(false);
              setEmail('auditor@voxguard.ai');
              setPassword('Auditor@123');
            }}
          >
            Demo Auditor
          </button>
        </div>

        <div style={{ marginTop: 14, textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 500 }}
          >
            {isRegister ? 'Already have an account? Sign in' : 'Need an auditor account? Register'}
          </button>
        </div>
      </div>
    </div>
  );
}
