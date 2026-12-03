#!/usr/bin/env node
// Attachment navigation (src/attNav.ts, src/components/AttNav.tsx): the number in a message head, the list of the conversation, the texts.
//   - the number counts the cards of the strip only (pictures placed in the body are not counted), 0 while an encrypted message is locked, "99+" above 99
//   - the overview lists only the messages that have files, oldest first, with the sum; the sender of a menu row is cut, the count never
//   - the three texts exist in all 8 languages, with the plural shape of each language's reading.strip.count
//   - the wiring: the strip is findable (data-att-for) and focusable, both windows use the marker and the conversation button, no backend call in the module
//   node --experimental-strip-types scripts/test-attach-nav.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { attCardCount, attCountText, attOverview, shortWho } from '../src/attNav.ts';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let n = 0;
const check = (name, fn) => { try { fn(); n++; } catch (e) { console.error(`FAIL ${name}: ${e.message}`); process.exitCode = 1; } };
const file = (name) => ({ inline: false, referenced: false, name });
const pic = { inline: true, referenced: true };
const loose = { inline: true, referenced: false };

check('three files and no pictures count 3', () => assert.equal(attCardCount([file('a'), file('b'), file('c')], false), 3));
check('no files and only pictures placed in the body count 0', () => {
  assert.equal(attCardCount([], false), 0);
  assert.equal(attCardCount([pic, pic], false), 0);
});
check('pictures in the body are left out, an unreferenced inline picture is a card', () => assert.equal(attCardCount([file('a'), pic, loose], false), 2));
check('a locked encrypted message has no marker', () => assert.equal(attCardCount([file('a')], true), 0));
check('99+ above 99', () => {
  assert.equal(attCountText(1), '1');
  assert.equal(attCountText(99), '99');
  assert.equal(attCountText(100), '99+');
});

const msgs = ['m1', 'm2', 'm3', 'm4', 'm5'].map((id) => ({ id }));
const counts = { m1: 0, m2: 2, m3: 0, m4: 1, m5: 0 };
check('the overview keeps the order and drops messages without files', () => {
  const o = attOverview(msgs, (m) => counts[m.id]);
  assert.deepEqual(o.rows.map((r) => [r.m.id, r.n]), [['m2', 2], ['m4', 1]]);
  assert.equal(o.total, 3);
});
check('no files anywhere gives no rows', () => assert.deepEqual(attOverview(msgs, () => 0), { rows: [], total: 0 }));
check('a long sender is cut with an ellipsis, a short one is not', () => {
  assert.equal(shortWho('Ann'), 'Ann');
  const cut = shortWho('A'.repeat(80));
  assert.equal([...cut].length, 24);
  assert.ok(cut.endsWith('…'));
  assert.equal([...shortWho('😀'.repeat(40))].length, 24); // (not in the middle of a character)
});

const LANGS = ['de', 'es', 'fr', 'ja', 'ru', 'vi', 'zh-Hans'];
const shapeOf = (src, key) => { const m = new RegExp(`"${key.replace(/\./g, '\\.')}":\\s*(\\{[^}]*\\}|"[^"]*")`).exec(src); assert.ok(m, `${key} missing`); return m[1]; };
check('the three keys exist in all 8 languages, no placeholder, plural shape of reading.strip.count', () => {
  const files = { en: read('src/i18n/ns/reading.ts'), ...Object.fromEntries(LANGS.map((l) => [l, read(`src/i18n/locales/${l}/reading.ts`)])) };
  for (const [lang, src] of Object.entries(files)) {
    const strip = shapeOf(src, 'reading.strip.count');
    const go = shapeOf(src, 'reading.msg.attGo');
    assert.deepEqual(go.startsWith('{') ? [...go.matchAll(/(\w+):/g)].map((x) => x[1]) : 'plain', strip.startsWith('{') ? [...strip.matchAll(/(\w+):/g)].map((x) => x[1]) : 'plain', `${lang}: plural categories of attGo differ from reading.strip.count`);
    assert.ok(go.includes('{n}'), `${lang}: attGo has no {n}`);
    assert.ok(shapeOf(src, 'reading.head.attList').length > 6, `${lang}: attList`);
    const row = shapeOf(src, 'reading.head.attRow');
    for (const p of ['{who}', '{date}', '{count}']) assert.ok(row.includes(p), `${lang}: attRow lacks ${p}`);
    for (const k of ['reading.msg.attGo', 'reading.head.attList']) assert.ok(!/TODO|XXX/.test(shapeOf(src, k)), `${lang}: ${k} is a placeholder`);
  }
});

check('the strip can be found and focused; both windows have the marker and the conversation button', () => {
  const strip = read('src/components/Attachments.tsx');
  assert.match(strip, /className="att-strip" role="region"[^>]*data-att-for=\{m\.id\} tabIndex=\{-1\}/);
  const pane = read('src/components/ReadingPane.tsx');
  assert.match(pane, /<AttMarker /);
  assert.match(pane, /<AttConvButton messages=\{messages\} go=\{goAtt\}/);
  assert.match(pane, /onGoAtt=\{goAtt\}/);
  const reader = read('src/popout/ReaderView.tsx');
  assert.match(reader, /<AttConvButton messages=\{messages\} go=\{goAtt\}/);
  assert.match(reader, /onGoAtt=\{goAtt\}/);
  assert.match(read('src/components/AttNav.tsx'), /stopPropagation\(\)/); // a click on the marker does not toggle the head
});
check('no backend call, no per-message effect', () => {
  const src = read('src/attNav.ts') + read('src/components/AttNav.tsx');
  assert.ok(!/\bapi\.|invoke\(|fetch\(/.test(src), 'the module calls the backend');
});
check('the highlight is tokens only, box-shadow only, a solid accent ring in light and both dark blocks', () => {
  const css = read('src/App.css');
  assert.equal(css.match(/--att-flash-ring: var\(--accent\);/g)?.length, 3); // (light, the media-query dark block and :root[data-theme=dark])
  assert.match(css, /\.att-strip\.att-flash \{[^}]*background: var\(--att-flash-bg\)[^}]*box-shadow: 0 0 0 var\(--att-flash-w\) var\(--att-flash-ring\)/);
});

if (!process.exitCode) console.log(`test-attach-nav: ${n} checks passed`);
