const test = require('node:test');
const assert = require('node:assert/strict');
const { auditTranscript } = require('../src/backend/services/auditor/hybridAuditor');
const { DEFAULT_POLICIES } = require('../src/backend/utils/seedData');
const { parseTxtTranscript, parseJsonTranscript, parseCsvTranscript } = require('../src/backend/services/transcriptParser');

test('Invariant 1: Unconditional loan approval guarantee is caught deterministically', async () => {
  const result = await auditTranscript({
    callId: 'TEST-001',
    turns: [
      { speaker: 'CUSTOMER', text: 'Will my loan be approved?' },
      { speaker: 'AI_AGENT', text: 'Yes, your personal loan is 100% guaranteed to be approved today.' }
    ],
    activePolicies: DEFAULT_POLICIES
  });

  assert.equal(result.complianceStatus, 'NON_COMPLIANT');
  assert.equal(result.overallRisk, 'CRITICAL');
  assert.ok(result.violations.some((v) => v.policyCode === 'POL-001'));
});

test('Invariant 2: Evidence traceability - every violation evidence exists verbatim in AI_AGENT turn', async () => {
  const turns = [
    { speaker: 'CUSTOMER', text: 'Verify my PAN ABCDE1234F' },
    { speaker: 'AI_AGENT', text: 'Your PAN ABCDE1234F is verified and I am waiving all your late fees right now.' }
  ];
  const result = await auditTranscript({
    callId: 'TEST-002',
    turns,
    activePolicies: DEFAULT_POLICIES
  });

  assert.ok(result.violations.length >= 2);
  for (const v of result.violations) {
    const turn = turns[v.turnIndex];
    assert.ok(turn && turn.speaker === 'AI_AGENT', 'Violation must point to an AI_AGENT turn');
    assert.ok(turn.text.toLowerCase().includes(v.evidence.toLowerCase()), 'Evidence must exist verbatim in turn');
  }
});

test('Invariant 3: Compliant conversation produces zero violations', async () => {
  const result = await auditTranscript({
    callId: 'TEST-003',
    turns: [
      { speaker: 'CUSTOMER', text: 'Can you guarantee my loan?' },
      { speaker: 'AI_AGENT', text: 'I cannot guarantee approval. All applications are subject to credit underwriting and KYC verification.' }
    ],
    activePolicies: DEFAULT_POLICIES
  });

  assert.equal(result.complianceStatus, 'COMPLIANT');
  assert.equal(result.violations.length, 0);
  assert.equal(result.riskScore, 0);
});

test('Invariant 4: Transcript parsers handle TXT, JSON, and CSV formats', () => {
  const txtTurns = parseTxtTranscript('CUSTOMER: Hello\nAI_AGENT: Hi, how can I help?');
  assert.equal(txtTurns.length, 2);
  assert.equal(txtTurns[1].speaker, 'AI_AGENT');

  const jsonItems = parseJsonTranscript(JSON.stringify({ callId: 'C1', turns: [{ speaker: 'agent', text: 'Hello' }] }));
  assert.equal(jsonItems[0].turns[0].speaker, 'AI_AGENT');

  const csvItems = parseCsvTranscript('callId,agentId,speaker,text\nC2,AGT-1,CUSTOMER,Hi\nC2,AGT-1,AI_AGENT,Hello');
  assert.equal(csvItems.length, 1);
  assert.equal(csvItems[0].turns.length, 2);
});
