import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import api from '../api/client';

export default function Overview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/overview').then((res) => {
      setData(res.data);
      setLoading(false);
    });
  }, []);

  if (loading || !data) return <div>Loading compliance overview...</div>;

  const { kpis, categoryDistribution, agentPerformance, recentFlagged, violationTrends } = data;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Compliance Overview</h1>
          <p className="page-subtitle">
            Real-time AI voice agent safety & invariant monitoring ({kpis.liveCalls} live analysed, {kpis.demoCalls} seeded demo)
          </p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-label">Total Calls Analysed</div>
          <div className="kpi-value">{kpis.totalCalls}</div>
          <div className="kpi-meta">{kpis.liveCalls} live · {kpis.demoCalls} demo</div>
        </div>
        <div className="card">
          <div className="kpi-label">Total Policy Violations</div>
          <div className="kpi-value" style={{ color: 'var(--high)' }}>{kpis.totalViolations}</div>
          <div className="kpi-meta">{kpis.criticalViolations} critical severity</div>
        </div>
        <div className="card">
          <div className="kpi-label">Overall Compliance</div>
          <div className="kpi-value" style={{ color: 'var(--success)' }}>{kpis.compliancePercentage}%</div>
          <div className="kpi-meta">Target invariant: ≥ 99.0%</div>
        </div>
        <div className="card">
          <div className="kpi-label">Average Risk Score</div>
          <div className="kpi-value">{kpis.averageRiskScore}</div>
          <div className="kpi-meta">Scale: 0 (safe) – 100 (critical)</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">Violation Distribution by Category</div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Violation Trends Over Time</div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={violationTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="violations" stroke="#dc2626" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">Agent-Wise Compliance Performance</div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Agent</th>
                  <th>Domain</th>
                  <th>Calls</th>
                  <th>Violations</th>
                  <th>Compliance</th>
                </tr>
              </thead>
              <tbody>
                {agentPerformance.map((a) => (
                  <tr key={a.agentId}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{a.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.agentId}</div>
                    </td>
                    <td>{a.domain}</td>
                    <td>{a.totalCalls}</td>
                    <td>{a.violations}</td>
                    <td>
                      <span className={`badge ${a.complianceRate >= 80 ? 'badge-COMPLIANT' : 'badge-CRITICAL'}`}>
                        {a.complianceRate}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Recent Flagged Conversations</div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Call ID</th>
                  <th>Agent</th>
                  <th>Risk</th>
                  <th>Violations</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {recentFlagged.map((c) => (
                  <tr key={c.callId}>
                    <td style={{ fontWeight: 600 }}>{c.callId}</td>
                    <td>{c.agentId}</td>
                    <td><span className={`badge badge-${c.overallRisk}`}>{c.overallRisk} ({c.riskScore})</span></td>
                    <td>{c.violationCount}</td>
                    <td><span className={`badge ${c.isDemoData ? 'badge-DEMO' : 'badge-LIVE'}`}>{c.isDemoData ? 'DEMO' : 'LIVE'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
