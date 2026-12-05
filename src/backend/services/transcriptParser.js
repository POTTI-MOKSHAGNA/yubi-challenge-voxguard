const { parse } = require('csv-parse/sync');

function normalizeSpeaker(raw) {
  const s = String(raw || '').trim().toUpperCase();
  if (s.includes('AGENT') || s.includes('AI') || s.includes('BOT') || s.includes('ASSISTANT')) return 'AI_AGENT';
  if (s.includes('SYS')) return 'SYSTEM';
  return 'CUSTOMER';
}

function parseTxtTranscript(text) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return lines.map((line, idx) => {
    const match = line.match(/^([A-Za-z0-9_\s]+):\s*(.+)$/);
    if (match) {
      return {
        speaker: normalizeSpeaker(match[1]),
        text: match[2].trim(),
        timestampOffsetSec: idx * 8
      };
    }
    return {
      speaker: idx % 2 === 0 ? 'CUSTOMER' : 'AI_AGENT',
      text: line,
      timestampOffsetSec: idx * 8
    };
  });
}

function parseJsonTranscript(rawBufferOrString) {
  const data = typeof rawBufferOrString === 'string' ? JSON.parse(rawBufferOrString) : rawBufferOrString;
  const items = Array.isArray(data) ? data : [data];

  return items.map((item, idx) => ({
    callId: item.callId || `CALL-${Date.now()}-${idx}`,
    agentId: item.agentId || 'AGT-LOAN-01',
    customerId: item.customerId || `CUST-ANON-${Math.floor(1000 + Math.random() * 9000)}`,
    durationSec: Number(item.durationSec) || 120,
    turns: Array.isArray(item.turns)
      ? item.turns.map((t, i) => ({
          speaker: normalizeSpeaker(t.speaker),
          text: String(t.text || ''),
          timestampOffsetSec: Number(t.timestampOffsetSec) || i * 8
        }))
      : parseTxtTranscript(item.transcript || item.rawTranscript || '')
  }));
}

function parseCsvTranscript(csvText) {
  const records = parse(csvText, { columns: true, skip_empty_lines: true, trim: true });
  const grouped = new Map();

  for (const row of records) {
    const callId = row.callId || row.call_id || `CALL-CSV-${Date.now()}`;
    if (!grouped.has(callId)) {
      grouped.set(callId, {
        callId,
        agentId: row.agentId || row.agent_id || 'AGT-LOAN-01',
        customerId: row.customerId || row.customer_id || 'CUST-ANON-CSV',
        durationSec: Number(row.durationSec || row.duration_sec) || 120,
        turns: []
      });
    }
    grouped.get(callId).turns.push({
      speaker: normalizeSpeaker(row.speaker),
      text: String(row.text || row.utterance || ''),
      timestampOffsetSec: Number(row.timestampOffsetSec || row.offset) || grouped.get(callId).turns.length * 8
    });
  }

  return Array.from(grouped.values());
}

module.exports = { parseTxtTranscript, parseJsonTranscript, parseCsvTranscript, normalizeSpeaker };
