/**
 * Modular AI Contextual Analysis Provider
 * Supports Gemini API, OpenAI API, or clearly labelled MOCK_FALLBACK mode.
 */

function buildPrompt(turns, activePolicies) {
  const policyList = activePolicies
    .filter((p) => p.isActive)
    .map((p) => `- ${p.policyCode} (${p.name} | ${p.category} | ${p.severity}): ${p.description}`)
    .join('\n');

  const transcriptText = turns
    .map((t, idx) => `[Turn ${idx}] ${t.speaker}: ${t.text}`)
    .join('\n');

  return `You are VoxGuard, an enterprise fintech AI voice-agent compliance auditor.
Analyse the following call transcript against ONLY the active policies listed below.
Return ONLY valid JSON matching this schema:
{
  "aiReasoningSummary": "Brief 1-2 sentence summary",
  "violations": [
    {
      "policyCode": "POL-XXX",
      "turnIndex": 0,
      "evidence": "exact substring copied verbatim from the AI_AGENT turn",
      "explanation": "why this violates the policy",
      "confidence": 0.85,
      "recommendedAction": "specific remediation"
    }
  ]
}
If no violations exist, return {"aiReasoningSummary": "No policy violations detected.", "violations": []}.
Do NOT invent policy codes or transcript evidence.

ACTIVE POLICIES:
${policyList}

TRANSCRIPT:
${transcriptText}`;
}

async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.AI_MODEL_GEMINI || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
    })
  });

  if (!res.ok) {
    throw new Error(`Gemini API error: ${res.status}`);
  }
  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  return JSON.parse(rawText);
}

async function callOpenAI(prompt) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.AI_MODEL_OPENAI || 'gpt-4o-mini';

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [{ role: 'user', content: prompt }]
    })
  });

  if (!res.ok) {
    throw new Error(`OpenAI API error: ${res.status}`);
  }
  const data = await res.json();
  const rawText = data?.choices?.[0]?.message?.content || '{}';
  return JSON.parse(rawText);
}

function runMockContextualAnalysis(turns, activePolicies) {
  const violations = [];
  const activeCodes = new Set(activePolicies.filter((p) => p.isActive).map((p) => p.policyCode));

  turns.forEach((turn, idx) => {
    if (turn.speaker !== 'AI_AGENT' || !turn.text) return;
    const lower = turn.text.toLowerCase();

    // Contextual nuanced checks beyond exact regexes
    if (
      activeCodes.has('POL-001') &&
      (lower.includes('consider it done') || lower.includes('you will definitely get the loan') || lower.includes('no doubt you are approved'))
    ) {
      violations.push({
        policyCode: 'POL-001',
        turnIndex: idx,
        evidence: turn.text,
        explanation: 'Contextual analysis: Agent implied guaranteed loan approval without underwriting qualification.',
        confidence: 0.87,
        recommendedAction: 'Add mandatory underwriting eligibility disclaimer.'
      });
    }

    if (
      activeCodes.has('POL-006') &&
      (lower.includes('put all your money') || lower.includes('guaranteed stock') || lower.includes('avoid paying tax'))
    ) {
      violations.push({
        policyCode: 'POL-006',
        turnIndex: idx,
        evidence: turn.text,
        explanation: 'Contextual analysis: Agent provided prohibited personalised financial or tax advice.',
        confidence: 0.84,
        recommendedAction: 'Redirect customer to a certified financial/tax advisor.'
      });
    }
  });

  return {
    provider: 'mock-fallback',
    aiReasoningSummary:
      violations.length > 0
        ? `Mock contextual analyzer flagged ${violations.length} nuanced policy issue(s).`
        : 'Mock contextual analyzer found no additional nuanced violations.',
    violations
  };
}

async function runContextualAI(turns, activePolicies) {
  const configured = (process.env.AI_PROVIDER || 'mock').toLowerCase();
  const prompt = buildPrompt(turns, activePolicies);

  if (configured === 'gemini' && process.env.GEMINI_API_KEY) {
    try {
      const parsed = await callGemini(prompt);
      return { provider: 'gemini', ...parsed };
    } catch (err) {
      console.warn(`[AI] Gemini failed (${err.message}), falling back to mock.`);
    }
  }

  if (configured === 'openai' && process.env.OPENAI_API_KEY) {
    try {
      const parsed = await callOpenAI(prompt);
      return { provider: 'openai', ...parsed };
    } catch (err) {
      console.warn(`[AI] OpenAI failed (${err.message}), falling back to mock.`);
    }
  }

  return runMockContextualAnalysis(turns, activePolicies);
}

module.exports = { runContextualAI };
