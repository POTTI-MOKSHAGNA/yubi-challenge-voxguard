import { useEffect, useState } from 'react';
import { Upload, Plus } from 'lucide-react';
import api from '../api/client';

export default function CallMonitoring() {
  const [transcripts, setTranscripts] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [rawText, setRawText] = useState('CUSTOMER: Can you guarantee my ₹5L loan is approved?\nAI_AGENT: Yes, your personal loan is 100% guaranteed to be approved today.');
  const [agentId, setAgentId] = useState('AGT-LOAN-01');
  const [submitting, setSubmitting] = useState(false);

  async function loadTranscripts() {
    const { data } = await api.get('/transcripts', { params: { search } });
    setTranscripts(data.transcripts);
  }

  useEffect(() => {
    loadTranscripts();
  }, [search]);

  async function handleManualSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/transcripts/manual', { agentId, rawTranscript: rawText });
      await loadTranscripts();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('agentId', agentId);
    setSubmitting(true);
    try {
      await api.post('/transcripts/upload', formData);
      await loadTranscripts();
    } finally {
      setSubmitting(false);
      e.target.value = '';
    }
  }

  async function inspectCall(callId) {
    const { data } = await api.get(`/transcripts/${callId}`);
    setSelected(data);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Call Monitoring & Ingestion</h1>
          <p className="page-subtitle">Upload TXT, JSON, or CSV transcripts or submit conversations for hybrid auditing</p>
        </div>
        <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
          <Upload size={15} /> Upload Transcript (TXT/JSON/CSV)
          <input type="file" accept=".txt,.json,.csv" hidden onChange={handleFileUpload} />
        </label>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">Submit Transcript Manually</div>
          <form onSubmit={handleManualSubmit}>
            <div className="form-group">
              <label className="form-label">Voice Agent</label>
              <select className="select" value={agentId} onChange={(e) => setAgentId(e.target.value)}>
                <option value="AGT-LOAN-01">AGT-LOAN-01 (Retail Loan Concierge)</option>
                <option value="AGT-COLL-02">AGT-COLL-02 (Collections & EMI Assist)</option>
                <option value="AGT-WLTH-03">AGT-WLTH-03 (Yubi Wealth Desk AI)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Transcript (Speaker: Text per line)</label>
              <textarea className="textarea" value={rawText} onChange={(e) => setRawText(e.target.value)} required />
            </div>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              <Plus size={15} /> {submitting ? 'Auditing...' : 'Ingest & Audit'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-title">
            <span>Transcript Inspector</span>
            {selected && <span className="badge badge-LIVE">{selected.transcript.callId}</span>}
          </div>
          {!selected ? (
            <p style={{ color: 'var(--text-muted)' }}>Select any call from the table below to inspect speaker turns and violations.</p>
          ) : (
            <div style={{ maxHeight: 240, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {selected.transcript.turns.map((t, i) => (
                <div key={i} style={{ padding: '8px 10px', borderRadius: 6, background: t.speaker === 'AI_AGENT' ? '#f8fafc' : '#eff6ff' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>{t.speaker} (Turn {i})</div>
                  <div>{t.text}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <span>Analysed Conversations</span>
          <input
            className="input"
            placeholder="Search Call ID, Agent, Customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: 260 }}
          />
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Call ID</th>
                <th>Agent</th>
                <th>Format</th>
                <th>Status</th>
                <th>Compliance</th>
                <th>Risk Score</th>
                <th>Source</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {transcripts.map((t) => (
                <tr key={t.callId}>
                  <td style={{ fontWeight: 600 }}>{t.callId}</td>
                  <td>{t.agentId}</td>
                  <td>{t.sourceFormat}</td>
                  <td>{t.processingStatus}</td>
                  <td>
                    {t.auditResult ? (
                      <span className={`badge badge-${t.auditResult.complianceStatus}`}>{t.auditResult.complianceStatus}</span>
                    ) : '-'}
                  </td>
                  <td>{t.auditResult ? `${t.auditResult.riskScore}/100` : '-'}</td>
                  <td><span className={`badge ${t.isDemoData ? 'badge-DEMO' : 'badge-LIVE'}`}>{t.isDemoData ? 'DEMO' : 'LIVE'}</span></td>
                  <td>
                    <button className="btn btn-sm" onClick={() => inspectCall(t.callId)}>Inspect</button>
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
