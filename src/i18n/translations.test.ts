import test from 'node:test';
import assert from 'node:assert/strict';
import { getTranslationStats, translate, TRANSLATIONS } from './index';

test('English, Tamil, and Sinhala catalogs have exact key parity and zero empty values', () => {
  const stats = getTranslationStats();
  assert.equal(stats.enCount, stats.taCount);
  assert.equal(stats.enCount, stats.siCount);
  assert.deepEqual(stats.missingInTa, []);
  assert.deepEqual(stats.missingInSi, []);
  assert.ok(stats.enCount >= 180, `Expected comprehensive key catalog, got ${stats.enCount}`);
});

test('Tamil and Sinhala translations contain real Unicode scripts', () => {
  assert.match(translate('ta', 'app.tagline'), /[\u0B80-\u0BFF]/);
  assert.match(translate('si', 'app.tagline'), /[\u0D80-\u0DFF]/);
  assert.ok(translate('en', 'app.tagline').includes('One World. Every AI Specialist.'));
});

test('All 17 specialists have translated names and descriptions in all 3 languages', () => {
  const ids = [
    'general', 'coding', 'mathematics', 'education', 'writing', 'translation',
    'business', 'science', 'data-analysis', 'ai-ml', 'research', 'data-engineering',
    'cybersecurity', 'english-learning', 'creative-writing', 'finance', 'marketing',
  ];
  for (const lang of ['en', 'ta', 'si'] as const) {
    for (const id of ids) {
      const name = TRANSLATIONS[lang][`specialist.${id}.name` as keyof typeof TRANSLATIONS.en];
      const desc = TRANSLATIONS[lang][`specialist.${id}.desc` as keyof typeof TRANSLATIONS.en];
      assert.ok(name && name.trim().length > 0, `Missing ${lang} name for ${id}`);
      assert.ok(desc && desc.trim().length > 0, `Missing ${lang} desc for ${id}`);
    }
  }
});
