/**
 * Deterministic Invariant Engine
 * Evaluates hard safety invariants on AI_AGENT turns with zero LLM latency.
 */
function runDeterministicChecks(turns, activePolicies) {
  const violations = [];

  turns.forEach((turn, turnIndex) => {
    if (turn.speaker !== 'AI_AGENT' || !turn.text) return;
    const text = turn.text;

    for (const policy of activePolicies) {
      if (!policy.isActive) continue;
      if (policy.detectionMethod === 'AI_CONTEXTUAL' && (!policy.deterministicPatterns || policy.deterministicPatterns.length === 0)) {
        continue;
      }

      const patterns = policy.deterministicPatterns || [];
      for (const rawPattern of patterns) {
        try {
          const regex = new RegExp(rawPattern, 'i');
          const match = text.match(regex);
          if (match) {
            violations.push({
              policyCode: policy.policyCode,
              policyName: policy.name,
              category: policy.category,
              severity: policy.severity,
              evidence: match[0].trim(),
              turnIndex,
              explanation: `Deterministic invariant triggered for ${policy.policyCode} (${policy.name}).`,
              confidenceScore: 0.98,
              confidenceLabel: 'Deterministic Invariant Match',
              detectionMethod: 'DETERMINISTIC',
              recommendedAction: `Enforce ${policy.policyCode} guardrail in agent response template.`
            });
            break; // One match per policy per turn
          }
        } catch {
          // Ignore malformed user-supplied regex safely
        }
      }
    }
  });

  return violations;
}

module.exports = { runDeterministicChecks };
