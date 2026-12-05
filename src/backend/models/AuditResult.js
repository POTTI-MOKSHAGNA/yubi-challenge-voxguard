const mongoose = require('mongoose');

const auditResultSchema = new mongoose.Schema(
  {
    callId: { type: String, required: true, unique: true, index: true },
    agentId: { type: String, required: true, index: true },
    complianceStatus: { type: String, enum: ['COMPLIANT', 'NON_COMPLIANT'], required: true, index: true },
    overallRisk: { type: String, enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'NONE'], required: true, index: true },
    riskScore: { type: Number, min: 0, max: 100, required: true },
    violationCount: { type: Number, default: 0 },
    aiProviderUsed: { type: String, default: 'mock' },
    aiReasoningSummary: { type: String, default: '' },
    processingLatencyMs: { type: Number, default: 0 },
    isDemoData: { type: Boolean, default: false, index: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('AuditResult', auditResultSchema);
