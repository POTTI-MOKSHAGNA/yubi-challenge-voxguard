const mongoose = require('mongoose');

const auditReportSchema = new mongoose.Schema(
  {
    reportId: { type: String, required: true, unique: true, index: true },
    callId: { type: String, required: true, index: true },
    agentId: { type: String, required: true },
    callSummary: { type: String, required: true },
    complianceResult: { type: String, enum: ['COMPLIANT', 'NON_COMPLIANT'], required: true },
    overallRisk: { type: String, required: true },
    riskScore: { type: Number, required: true },
    violations: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Violation' }],
    aiReasoningSummary: { type: String, default: '' },
    suggestedCorrectiveActions: [{ type: String }],
    isDemoData: { type: Boolean, default: false, index: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('AuditReport', auditReportSchema);
