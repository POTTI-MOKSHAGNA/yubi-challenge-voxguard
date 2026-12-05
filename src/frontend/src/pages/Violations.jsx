import { useEffect, useState } from 'react';
import api from '../api/client';

export default function Violations() {
  const [violations, setViolations] = useState([]);
  const [severity, setSeverity] = useState('');
  const [search, setSearch] = useState('');

  async function load() {
    const { data } = await api.get('/violations', { params: { severity, search } });
    setViolations(data.violations);
  }

  useEffect(() => {
    load();
  }, [severity, search]);

  async function updateStatus(id, reviewStatus) {
    await api.patch(`/violations/${id}/review`, { reviewStatus });
    load();
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Violation Management</h1>
          <p className="page-subtitle">Explainable policy breaches with verbatim transcript evidence and auditor review</p>
        </div>
      </div>

      <div className="card">
        <div className="card-title" style={{ gap: 12, flexWrap: 'wrap' }}>
          <input
            className="input"
            placeholder="Search by Call ID, Policy, or Evidence..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: 300 }}
          />
          <select className="select" value={severity} onChange={(e) => setSeverity(e.target.value)} style={{ maxWidth: 180 }}>
            <option value="">All Severities</option>
            <option value="CRITICAL">CRITICAL</option>
            <option value="HIGH">HIGH</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="LOW">LOW</option>
          </select>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID & Call</th>
                <th>Policy</th>
                <th>Severity</th>
                <th>Verbatim Evidence & Explanation</th>
                <th>Method & Confidence</th>
                <th>Review Status</th>
              </tr>
            </thead>
            <tbody>
              {violations.map((v) => (
                <tr key={v._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{v.violationId}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{v.callId} · {v.agentId}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{v.policyCode}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{v.policyName}</div>
                  </td>
                  <td><span className={`badge badge-${v.severity}`}>{v.severity}</span></td>
                  <td style={{ maxWidth: 360 }}>
                    <div className="evidence-box">"{v.evidence}"</div>
                    <div style={{ fontSize: 12, marginTop: 4 }}>{v.explanation}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: 12 }}>{v.detectionMethod}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      Score: {v.confidenceScore} ({v.confidenceLabel})
                    </div>
                  </td>
                  <td>
                    <select
                      className="select"
                      value={v.reviewStatus}
                      onChange={(e) => updateStatus(v._id, e.target.value)}
                      style={{ minWidth: 135 }}
                    >
                      <option value="OPEN">OPEN</option>
                      <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="DISMISSED">DISMISSED</option>
                      <option value="REMEDIATED">REMEDIATED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
