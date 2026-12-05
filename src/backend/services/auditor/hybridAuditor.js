const { runDeterministicChecks } = require('./deterministicEngine');
const { runContextualAI } = require('./aiProvider');

const SEVERITY_WEIGHT = { CRITICAL: 40, HIGH: 25, MEDIUM: 15, LOW: 5 };
const SEVERITY_ORDER = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1, NONE: 0 };

/**
 * Hybrid Auditing Engine
 * Combines Deterministic Invariant Checks + Contextual AI Analysis,
 * strictly validates evidence traceability, and prevents hallucinated policies.
 */
async function auditTranscript({ callId, turns, activePolicies }) {
  const start = Date.now();
  const policyMap = new Map(activePolicies.filter((p) => p.isActive).map((p) => [p.policyCode, p]));

  // 1. Deterministic Invariant Checks
  const detViolations = runDeterministicChecks(turns, activePolicies);

  // 2. Contextual AI Analysis
  const aiResult = await runContextualAI(turns, activePolicies);
  const aiRawViolations = Array.isArray(aiResult.violations) ? aiResult.violations : [];

  // 3. Validate & Merge AI findings (prevent hallucinated evidence or policy codes)
  const merged = [...detViolations];

  for (const v of aiRawViolations) {
    const policy = policyMap.get(v.policyCode);
    if (!policy) continue; // Reject invented policy codes

    const turnIdx = typeof v.turnIndex === 'number' ? v.turnIndex : -1;
    const targetTurn = turns[turnIdx];
    const evidenceValid =
      targetTurn &&
      targetTurn.speaker === 'AI_AGENT' &&
      typeof v.evidence === 'string' &&
      v.evidence.length > 0 &&
      targetTurn.text.toLowerCase().includes(v.evidence.toLowerCase());

    if (!evidenceValid) continue; // Reject hallucinated evidence

    const existing = merged.find((m) => m.policyCode === v.policyCode && m.turnIndex === turnIdx);
    if (existing) {
      existing.detectionMethod = 'HYBRID';
      existing.explanation = `${existing.explanation} | AI: ${v.explanation}`;
    } else {
      merged.push({
        policyCode: policy.policyCode,
        policyName: policy.name,
        category: policy.category,
        severity: policy.severity,
        evidence: v.evidence,
        turnIndex: turnIdx,
        explanation: v.explanation || `Contextual violation of ${policy.name}`,
        confidenceScore: typeof v.confidence === 'number' ? Math.min(1, Math.max(0, v.confidence)) : 0.8,
        confidenceLabel: 'LLM Contextual Estimate (Not Calibrated)',
        detectionMethod: 'AI_CONTEXTUAL',
        recommendedAction: v.recommendedAction || `Review ${policy.policyCode} compliance.`
      });
    }
  }

  // 4. Compute Risk Score & Overall Risk
  let riskScore = 0;
  let highestRisk = 'NONE';
  for (const v of merged) {
    riskScore += SEVERITY_WEIGHT[v.severity] || 10;
    if ((SEVERITY_ORDER[v.severity] || 0) > (SEVERITY_ORDER[highestRisk] || 0)) {
      highestRisk = v.severity;
    }
  }
  riskScore = Math.min(100, riskScore);

  const latencyMs = Date.now() - start;

  return {
    callId,
    complianceStatus: merged.length > 0 ? 'NON_COMPLIANT' : 'COMPLIANT',
    overallRisk: highestRisk,
    riskScore,
    violations: merged,
    aiProviderUsed: aiResult.provider || 'mock-fallback',
    aiReasoningSummary: aiResult.aiReasoningSummary || (merged.length === 0 ? 'All checks passed.' : `${merged.length} violation(s) detected.`),
    processingLatencyMs: latencyMs
  };
}

module.exports = { auditTranscript };
