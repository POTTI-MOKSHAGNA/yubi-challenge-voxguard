const express = require('express');
const AuditReport = require('../models/AuditReport');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const reports = await AuditReport.find()
      .populate('violations')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json({ reports });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:reportId/csv', authenticate, async (req, res) => {
  try {
    const report = await AuditReport.findOne({ reportId: req.params.reportId }).populate('violations').lean();
    if (!report) return res.status(404).json({ error: 'Report not found.' });

    const header = 'ReportID,CallID,AgentID,Compliance,RiskScore,ViolationID,PolicyCode,Severity,Evidence,Explanation,RecommendedAction\n';
    const rows =
      report.violations && report.violations.length > 0
        ? report.violations
            .map((v) =>
              [
                report.reportId,
                report.callId,
                report.agentId,
                report.complianceResult,
                report.riskScore,
                v.violationId,
                v.policyCode,
                v.severity,
                `"${String(v.evidence || '').replace(/"/g, '""')}"`,
                `"${String(v.explanation || '').replace(/"/g, '""')}"`,
                `"${String(v.recommendedAction || '').replace(/"/g, '""')}"`
              ].join(',')
            )
            .join('\n')
        : `${report.reportId},${report.callId},${report.agentId},${report.complianceResult},${report.riskScore},NONE,NONE,NONE,"","",""`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${report.reportId}.csv"`);
    res.send(header + rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
