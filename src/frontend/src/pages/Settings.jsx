import { useEffect, useState } from 'react';
import api from '../api/client';

export default function Settings() {
  const [health, setHealth] = useState(null);
  const user = JSON.parse(localStorage.getItem('voxguard_user') || '{}');

  useEffect(() => {
    api.get('/health').then((res) => setHealth(res.data));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Settings</h1>
          <p className="page-subtitle">User profile, RBAC permissions, and AI auditing provider status</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">User Profile</div>
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Role:</strong> {user.role?.toUpperCase()}</p>
          <p><strong>Department:</strong> {user.department || 'Compliance & Risk'}</p>
        </div>

        <div className="card">
          <div className="card-title">AI Auditing Engine Status</div>
          <p><strong>API Status:</strong> {health?.status || 'Checking...'}</p>
          <p><strong>Active AI Provider:</strong> {health?.aiProvider || 'mock'}</p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
            Configure <code>AI_PROVIDER=gemini</code> or <code>openai</code> with your API key in <code>.env</code> for live LLM contextual analysis.
          </p>
        </div>
      </div>
    </div>
  );
}
