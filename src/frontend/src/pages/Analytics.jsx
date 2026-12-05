import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import api from '../api/client';

const COLORS = ['#dc2626', '#ea580c', '#d97706', '#0284c7'];

export default function Analytics() {
  const [data, setData] = useState(null);
  const [category, setCategory] = useState('');

  useEffect(() => {
    api.get('/analytics/summary', { params: { category } }).then((res) => setData(res.data));
  }, [category]);

  if (!data) return <div>Loading analytics...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics & Compliance Insights</h1>
          <p className="page-subtitle">
            {data.liveRecords} live records · {data.demoRecords} demo records · P95 Audit Latency: {data.p95LatencyMs} ms
          </p>
        </div>
        <select className="select" value={category} onChange={(e) => setCategory(e.target.value)} style={{ maxWidth: 220 }}>
          <option value="">All Categories</option>
          <option>Privacy Protection</option>
          <option>Financial Accuracy</option>
          <option>Unauthorised Commitments</option>
          <option>Customer Safety</option>
          <option>Regulatory Compliance</option>
        </select>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">Severity Distribution</div>
          <div style={{ height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.severityDistribution} dataKey="count" nameKey="severity" cx="50%" cy="50%" outerRadius={85} label>
                  {data.severityDistribution.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Detection Method Distribution</div>
          <div style={{ height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.detectionMethodDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="method" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#0f172a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Most Frequently Violated Policies</div>
        <div style={{ height: 250 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.topViolatedPolicies} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" allowDecimals={false} />
              <YAxis type="category" dataKey="policy" width={220} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#2563eb" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
