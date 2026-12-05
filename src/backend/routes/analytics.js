const express = require('express');
const AuditResult = require('../models/AuditResult');
const Violation = require('../models/Violation');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/summary', authenticate, async (req, res) => {
  try {
    const { category } = req.query;
    const vFilter = category ? { category } : {};

    const [audits, violations] = await Promise.all([
      AuditResult.find().lean(),
      Violation.find(vFilter).lean()
    ]);

    const severityDist = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    const methodDist = { DETERMINISTIC: 0, AI_CONTEXTUAL: 0, HYBRID: 0 };
    const policyCounts = {};

    for (const v of violations) {
      severityDist[v.severity] = (severityDist[v.severity] || 0) + 1;
      methodDist[v.detectionMethod] = (methodDist[v.detectionMethod] || 0) + 1;
      policyCounts[v.policyName] = (policyCounts[v.policyName] || 0) + 1;
    }

    const topPolicies = Object.entries(policyCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([policy, count]) => ({ policy, count }));

    const latencies = audits.map((a) => a.processingLatencyMs || 0).sort((a, b) => a - b);
    const p95LatencyMs = latencies.length > 0 ? latencies[Math.floor(latencies.length * 0.95)] : 0;

    res.json({
      severityDistribution: Object.entries(severityDist).map(([severity, count]) => ({ severity, count })),
      detectionMethodDistribution: Object.entries(methodDist).map(([method, count]) => ({ method, count })),
      topViolatedPolicies: topPolicies,
      p95LatencyMs,
      totalAudited: audits.length,
      liveRecords: audits.filter((a) => !a.isDemoData).length,
      demoRecords: audits.filter((a) => a.isDemoData).length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
