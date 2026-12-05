const CallTranscript = require('../models/CallTranscript');
const Policy = require('../models/Policy');
const Violation = require('../models/Violation');
const AuditResult = require('../models/AuditResult');
const AuditReport = require('../models/AuditReport');
const { auditTranscript } = require('./auditor/hybridAuditor');

async function processSingleTranscript(transcriptDoc) {
  try {
    transcriptDoc.processingStatus = 'PROCESSING';
    await transcriptDoc.save();

    const activePolicies = await Policy.find({ isActive: true }).lean();
    const audit = await auditTranscript({
      callId: transcriptDoc.callId,
      turns: transcriptDoc.turns,
      activePolicies
    });

    // Remove any previous results for idempotent re-audits
    await Violation.deleteMany({ callId: transcriptDoc.callId });
    await AuditResult.deleteMany({ callId: transcriptDoc.callId });
    await AuditReport.deleteMany({ callId: transcriptDoc.callId });

    const violationDocs = await Violation.insertMany(
      audit.violations.map((v, idx) => ({
        violationId: `VIO-${transcriptDoc.callId}-${idx + 1}`,
        callId: transcriptDoc.callId,
        transcriptRef: transcriptDoc._id,
        agentId: transcriptDoc.agentId,
        policyCode: v.policyCode,
        policyName: v.policyName,
        category: v.category,
        severity: v.severity,
        evidence: v.evidence,
        turnIndex: v.turnIndex,
        explanation: v.explanation,
        confidenceScore: v.confidenceScore,
        confidenceLabel: v.confidenceLabel,
        detectionMethod: v.detectionMethod,
        recommendedAction: v.recommendedAction,
        reviewStatus: 'OPEN',
        isDemoData: transcriptDoc.isDemoData || false
      }))
    );

    const auditResult = await AuditResult.create({
      callId: transcriptDoc.callId,
      agentId: transcriptDoc.agentId,
      complianceStatus: audit.complianceStatus,
      overallRisk: audit.overallRisk,
      riskScore: audit.riskScore,
      violationCount: violationDocs.length,
      aiProviderUsed: audit.aiProviderUsed,
      aiReasoningSummary: audit.aiReasoningSummary,
      processingLatencyMs: audit.processingLatencyMs,
      isDemoData: transcriptDoc.isDemoData || false
    });

    await AuditReport.create({
      reportId: `RPT-${transcriptDoc.callId}`,
      callId: transcriptDoc.callId,
      agentId: transcriptDoc.agentId,
      callSummary: `Automated audit of ${transcriptDoc.turns.length} conversation turns for agent ${transcriptDoc.agentId}.`,
      complianceResult: audit.complianceStatus,
      overallRisk: audit.overallRisk,
      riskScore: audit.riskScore,
      violations: violationDocs.map((v) => v._id),
      aiReasoningSummary: audit.aiReasoningSummary,
      suggestedCorrectiveActions: [...new Set(violationDocs.map((v) => v.recommendedAction))],
      isDemoData: transcriptDoc.isDemoData || false
    });

    transcriptDoc.processingStatus = 'COMPLETED';
    await transcriptDoc.save();

    return { auditResult, violations: violationDocs };
  } catch (err) {
    transcriptDoc.processingStatus = 'FAILED';
    transcriptDoc.errorMessage = err.message;
    await transcriptDoc.save();
    throw err;
  }
}

async function processBatchTranscripts(transcriptDocs, concurrency = Number(process.env.BATCH_CONCURRENCY) || 10) {
  const results = [];
  for (let i = 0; i < transcriptDocs.length; i += concurrency) {
    const chunk = transcriptDocs.slice(i, i + concurrency);
    const settled = await Promise.allSettled(chunk.map((doc) => processSingleTranscript(doc)));
    results.push(...settled);
  }
  return results;
}

module.exports = { processSingleTranscript, processBatchTranscripts };
