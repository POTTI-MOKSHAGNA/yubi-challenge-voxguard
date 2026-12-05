const express = require('express');
const CallTranscript = require('../models/CallTranscript');
const AuditResult = require('../models/AuditResult');
const Violation = require('../models/Violation');
const VoiceAgent = require('../models/VoiceAgent');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/overview', authenticate, async (req, res) => {
  try {
    const [totalCalls, auditResults, violations, agents] = await Promise.all([
      CallTranscript.countDocuments({ processingStatus: 'COMPLETED' }),
      AuditResult.find().lean(),
      Violation.find().sort({ createdAt: -1 }).lean(),
      VoiceAgent.find().lean()
    ]);

    const liveCalls = auditResults.filter((a) => !a.isDemoData).length;
    const demoCalls = auditResults.filter((a) => a.isDemoData).length;

    const totalViolations = violations.length;
    const criticalViolations = violations.filter((v) => v.severity === 'CRITICAL').length;
    const compliantCount = auditResults.filter((a) => a.complianceStatus === 'COMPLIANT').length;
    const compliancePercentage = auditResults.length > 0 ? Math.round((compliantCount / auditResults.length) * 1000) / 10 : 100;
    const averageRiskScore =
      auditResults.length > 0
        ? Math.round((auditResults.reduce((acc, a) => acc + a.riskScore, 0) / auditResults.length) * 10) / 10
        : 0;

    // Violation distribution by category
    const categoryMap = {};
    for (const v of violations) {
      categoryMap[v.category] = (categoryMap[v.category] || 0) + 1;
    }
    const categoryDistribution = Object.entries(categoryMap).map(([category, count]) => ({ category, count }));

    // Agent-wise compliance
    const agentPerformance = agents.map((agent) => {
      const agentAudits = auditResults.filter((a) => a.agentId === agent.agentId);
      const agentCompliant = agentAudits.filter((a) => a.complianceStatus === 'COMPLIANT').length;
      const agentViolations = violations.filter((v) => v.agentId === agent.agentId).length;
      return {
        agentId: agent.agentId,
        name: agent.name,
        domain: agent.domain,
        totalCalls: agentAudits.length,
        violations: agentViolations,
        complianceRate: agentAudits.length > 0 ? Math.round((agentCompliant / agentAudits.length) * 100) : 100
      };
    });

    // Recent flagged conversations
    const recentFlagged = auditResults
      .filter((a) => a.complianceStatus === 'NON_COMPLIANT')
      .slice(0, 6);

    // Trend series (grouped by date)
    const trendMap = {};
    for (const v of violations) {
      const day = new Date(v.createdAt || Date.now()).toISOString().slice(0, 10);
      trendMap[day] = (trendMap[day] || 0) + 1;
    }
    const violationTrends = Object.entries(trendMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, violations: count }));

    res.json({
      kpis: {
        totalCalls,
        liveCalls,
        demoCalls,
        totalViolations,
        criticalViolations,
        compliancePercentage,
        averageRiskScore
      },
      categoryDistribution,
      agentPerformance,
      recentFlagged,
      violationTrends
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
