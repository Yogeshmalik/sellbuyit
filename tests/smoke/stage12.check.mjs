// Run from the repository root: npm run test:smoke
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';
import { translate } from '../../src/locales/translate.js';
import { messages } from '../../src/locales/messages.js';
import { plainLanguageMessages } from '../../src/locales/plainLanguageMessages.js';
import { guideCards, journey, charges, faqs, example, local } from '../../src/content/education.js';
const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const languages = ['en', 'hi', 'hinglish'];
test('Stage 12 display copy is complete in three languages, without changing unknown source text', () => {
  for (const [key, tuple] of Object.entries(plainLanguageMessages)) {
    assert.equal(tuple.length, 3, key);
    for (const [i, language] of languages.entries()) {
      assert.ok(tuple[i].trim(), key);
      assert.equal(translate(language, key), tuple[i], key);
    }
  }
  for (const language of languages) {
    assert.equal(translate(language, 'unmapped official source or API message'), 'unmapped official source or API message');
    assert.equal(translate(language, 97), 97);
  }
});
test('Stage 12 financial meanings and equivalent labels are preserved', () => {
  for (const language of languages) {
    assert.equal(translate(language, 'Broker proceeds'), translate(language, 'Estimated broker proceeds (before income tax)'));
    assert.equal(translate(language, 'After-tax proceeds'), translate(language, 'Money left after tax reserve'));
    assert.equal(translate(language, 'Total acquisition cost'), translate(language, 'Total purchase cost (with fees)'));
    assert.equal(translate(language, 'Estimated tax reserve'), translate(language, 'Estimated income tax to reserve'));
  }
  assert.match(translate('en', 'Estimated broker proceeds (before income tax)'), /before income tax/);
  assert.match(faqs.find(f => f.id === 'stcg').a[0], /12 months or less/);
  assert.match(faqs.find(f => f.id === 'ltcg').a[0], /more than 12 months/);
  assert.match(faqs.find(f => f.id === 'fifo').a[0], /one demat account/);
  assert.match(faqs.find(f => f.id === 'threshold').a[0], /annual/);
});
test('Stage 12 educational content retains its coverage, examples and source references', () => {
  assert.equal(faqs.length, 15);
  assert.equal(charges.length, 13);
  assert.equal(guideCards.length, 3);
  assert.equal(journey.length, 10);
  assert.equal(example.options[example.correct], '₹150');
  const tuples = [...guideCards.map(c => c.text), ...journey, ...charges.flatMap(r => r.slice(0, 4)), ...faqs.flatMap(f => [f.q, f.a]), example.question, example.explanation];
  for (const tuple of tuples) {
    assert.equal(tuple.length, 3);
    for (const language of languages) assert.ok(local(language, tuple).trim());
  }
  for (const faq of faqs) assert.ok(faq.source);
  assert.match(faqs.find(f => f.id === 'wait').a[0], /Use Sell Today or Wait/);
  assert.doesNotMatch(faqs.find(f => f.id === 'wait').a[0], /no dedicated/);
});
test('Stage 12 optional guide material stays expandable and current tools are linked', () => {
  const guide = read('src/pages/EducationPage.jsx');
  assert.equal((guide.match(/<details className="education-section education-expand">/g) || []).length, 2);
  assert.match(guide, /to="\/trade-planning"/);
  assert.match(guide, /to="\/sell-or-wait"/);
  assert.match(guide, /visibleCharges\.map/);
  assert.match(guide, /<ReportActions/);
  assert.match(read('src/components/Results.jsx'), /Estimated net profit \/ loss/);
});
test('Stage 12 direct literal translations are covered across JSX', () => {
  const walk = (dir) => readdirSync(new URL(`../../${dir}/`, import.meta.url), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]);
  for (const file of walk('src').filter(file => file.endsWith('.jsx'))) {
    for (const match of read(file).matchAll(/\bt\(\s*("(?:\\.|[^"\\])*")\s*,?\s*\)/g)) {
      const key = JSON.parse(match[1]);
      assert.ok(Object.hasOwn(messages, key), `${file}: ${key}`);
    }
  }
});
