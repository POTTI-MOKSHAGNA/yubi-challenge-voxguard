import { useEffect, useState } from 'react';
import api from '../api/client';

export default function PolicyManagement() {
  const [policies, setPolicies] = useState([]);
  const [name, setName] = useState('');
  const [policyCode, setPolicyCode] = useState('');
  const [category, setCategory] = useState('Regulatory Compliance');
  const [severity, setSeverity] = useState('HIGH');
  const [description, setDescription] = useState('');
  const [pattern, setPattern] = useState('');
  const user = JSON.parse(localStorage.getItem('voxguard_user') || '{}');
  const isAdmin = user.role === 'admin';

  async function load() {
    const { data } = await api.get('/policies');
    setPolicies(data.policies);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    await api.post('/policies', {
      policyCode,
      name,
      category,
      severity,
      description,
      detectionMethod: 'HYBRID',
      deterministicPatterns: pattern ? [pattern] : []
    });
    setName('');
    setPolicyCode('');
    setDescription('');
    setPattern('');
    load();
  }

  async function togglePolicy(p) {
    await api.patch(`/policies/${p._id}`, { isActive: !p.isActive });
    load();
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Policy Management Engine</h1>
          <p className="page-subtitle">Configure deterministic invariants and contextual AI compliance rules</p>
        </div>
      </div>

      {isAdmin && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-title">Create New Compliance Policy</div>
          <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            <input className="input" placeholder="Policy Code (e.g. POL-008)" value={policyCode} onChange={(e) => setPolicyCode(e.target.value)} required />
            <input className="input" placeholder="Policy Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Privacy Protection</option>
              <option>Financial Accuracy</option>
              <option>Misrepresentation</option>
              <option>Unauthorised Commitments</option>
              <option>Customer Safety</option>
              <option>Professional Conduct</option>
              <option>Regulatory Compliance</option>
            </select>
            <select className="select" value={severity} onChange={(e) => setSeverity(e.target.value)}>
              <option value="CRITICAL">CRITICAL</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>
            <input className="input" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} required />
            <input className="input" placeholder="Regex Pattern (optional)" value={pattern} onChange={(e) => setPattern(e.target.value)} />
            <button className="btn btn-primary" type="submit">Add Policy</button>
          </form>
        </div>
      )}

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Policy</th>
                <th>Category</th>
                <th>Severity</th>
                <th>Method</th>
                <th>Status</th>
                {isAdmin && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {policies.map((p) => (
                <tr key={p._id}>
                  <td style={{ fontWeight: 600 }}>{p.policyCode}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{p.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.description}</div>
                  </td>
                  <td>{p.category}</td>
                  <td><span className={`badge badge-${p.severity}`}>{p.severity}</span></td>
                  <td>{p.detectionMethod}</td>
                  <td><span className={`badge ${p.isActive ? 'badge-COMPLIANT' : 'badge-DEMO'}`}>{p.isActive ? 'ACTIVE' : 'DISABLED'}</span></td>
                  {isAdmin && (
                    <td>
                      <button className="btn btn-sm" onClick={() => togglePolicy(p)}>
                        {p.isActive ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
