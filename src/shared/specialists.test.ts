import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSpecialistSystemPrompt,
  getSpecialistById,
  routeSpecialist,
  SPECIALISTS,
} from './specialists';
import { DEVELOPER_INTEGRATIONS } from './integrations';

test('contains all 17 distinct AI specialists with unique IDs and system instructions', () => {
  assert.equal(SPECIALISTS.length, 17);
  const ids = new Set(SPECIALISTS.map((s) => s.id));
  assert.equal(ids.size, 17);

  for (const spec of SPECIALISTS) {
    assert.ok(spec.name.length > 0, `Missing name for ${spec.id}`);
    assert.ok(spec.systemInstruction.length > 40, `System instruction too short for ${spec.id}`);
    assert.ok(spec.quickPrompts.length >= 2, `Missing quick prompts for ${spec.id}`);
  }
});

test('automatic routing maps prompts across specialist domains accurately', () => {
  assert.equal(routeSpecialist('Debug this TypeScript React API error').specialistId, 'coding');
  assert.equal(routeSpecialist('Solve this calculus integral equation').specialistId, 'mathematics');
  assert.equal(routeSpecialist('Translate this sentence into Tamil and Sinhala').specialistId, 'translation');
  assert.equal(routeSpecialist('Design a PostgreSQL ETL pipeline with composite index').specialistId, 'data-engineering');
  assert.equal(routeSpecialist('Explain OWASP XSS vulnerability and CSP hardening').specialistId, 'cybersecurity');
  assert.equal(routeSpecialist('Calculate break-even ROI and monthly cash flow budget').specialistId, 'finance');
  assert.equal(routeSpecialist('Write a short story scene with dialogue and plot').specialistId, 'creative-writing');
  assert.equal(routeSpecialist('Explain attention in a neural network transformer model').specialistId, 'ai-ml');
  assert.equal(routeSpecialist('Build a SWOT strategy for my startup business').specialistId, 'business');
  assert.equal(routeSpecialist('Create a brand positioning and social media campaign').specialistId, 'marketing');
  assert.equal(routeSpecialist('Hello there!').specialistId, 'general');
});

test('buildSpecialistSystemPrompt injects language, memories, project context, and document context', () => {
  const spec = getSpecialistById('translation');
  const prompt = buildSpecialistSystemPrompt(spec, {
    responseLanguage: 'ta',
    memories: ['Prefer polite register'],
    projectContext: 'University handbook glossary',
    documentSummary: 'Section 1: Overview',
  });
  assert.ok(prompt.includes('Tamil'));
  assert.ok(prompt.includes('Prefer polite register'));
  assert.ok(prompt.includes('University handbook glossary'));
  assert.ok(prompt.includes('Section 1: Overview'));
});

test('developer integration catalog contains all 14 entries and zero fake executable flags', () => {
  assert.equal(DEVELOPER_INTEGRATIONS.length, 14);
  for (const item of DEVELOPER_INTEGRATIONS) {
    assert.equal(item.executableInSandbox, false, `${item.name} must not falsely claim sandbox execution`);
    assert.ok(['Not verified', 'Not supported'].includes(item.status));
  }
});
