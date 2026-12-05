import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import api from '../api/client';

export default function AuditReports() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    api.get('/reports').then((res) => setReports(res.data.reports));
  }, []);

  async function downloadCsv(reportId) {
    const res = await api.get(`/reports/${reportId}/csv`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportId}.csv`;
    a.click();
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Explainable Audit Reports</h1>
          <p className="page-subtitle">Traceable compliance reports with verbatim evidence and corrective actions</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {reports.map((r) => (
          <div className="card" key={r.reportId}>
            <div className="card-title">
              <div>
                <span style={{ fontWeight: 700 }}>{r.reportId}</span> · {r.callId} ({r.agentId})
                <span className={`badge badge-${r.complianceResult}`} style={{ marginLeft: 10 }}>{r.complianceResult}</span>
              </div>
              <button className="btn btn-sm" onClick={() => downloadCsv(r.reportId)}>
                <Download size={14} /> Export CSV
              </button>
            </div>
            <p style={{ marginBottom: 8 }}>{r.callSummary}</p>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
              <strong>AI Reasoning:</strong> {r.aiReasoningSummary}
            </div>
            {r.suggestedCorrectiveActions?.length > 0 && (
              <div style={{ fontSize: 12 }}>
                <strong>Corrective Actions:</strong> {r.suggestedCorrectiveActions.join(' · ')}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
