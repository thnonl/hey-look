#!/usr/bin/env node
// Shift+click, Ctrl+click and Ctrl+Shift+click on the rows of the mail list select several conversations (real mouse events in the dev preview).
//   node scripts/test-row-select-ui.mjs [--require-browser | --url=http://127.0.0.1:1420/]
import { sleep, startHarness } from './cdp-harness.mjs';

const H = await startHarness('test-row-select-ui', { vitePort0: 6610 });
const { evaluate, cdp } = H;
const failures = [];
let checks = 0;
const same = (got, want, m) => { checks++; const [g, w] = [JSON.stringify(got), JSON.stringify(want)]; if (g !== w) { failures.push(m); console.error(`FAIL ${m}: ${g}, expected ${w}`); } };
const until = async (expr, ms = 8000) => { for (let t0 = Date.now(); Date.now() - t0 < ms; await sleep(50)) if (await evaluate(`!!(${expr})`).catch(() => false)) return true; same(false, true, `in time: ${expr}`); return false; };
const CTRL = 2, SHIFT = 8;
/** a real click on a row (`part`: something inside it) */
const click = async (id, modifiers = 0, part = '.subject', count = 1) => {
  const [x, y] = await evaluate(`(() => { const row = document.querySelector('.ml-row[data-thread="${id}"]'); row.scrollIntoView({ block: 'nearest' }); const r = row.querySelector('${part}').getBoundingClientRect(); return [r.left + Math.min(10, r.width / 2), r.top + r.height / 2]; })()`);
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, modifiers });
  for (let n = 1; n <= count; n++) for (const type of ['mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: n, modifiers });
  await sleep(150);
};
const S = 'window.__store.getState()';
const state = () => evaluate(`(() => { const s = ${S}; const o = s.threads.map((t) => t.threadId); return { checked: o.filter((id) => s.checked.has(id)).map((id) => o.indexOf(id)), marked: [...document.querySelectorAll('.ml-row.checked')].map((r) => o.indexOf(r.dataset.thread)), open: o.indexOf(s.selected), compose: !!s.compose }; })()`);
const expect = async (rows, open, m) => { const s = await state(); same(s.checked, rows, `${m}: selected`); same(s.marked, rows, `${m}: marked on screen`); same(s.open, open, `${m}: open conversation`); };
try {
  await H.openApp('lang=en&nativemenu=off', 1280, 900);
  await until(`${S}.loaded === true && document.querySelectorAll('.ml-row[data-thread]').length > 5`, 20000);
  await sleep(800);
  const ids = await evaluate(`${S}.threads.slice(0, 6).map((t) => t.threadId)`);

  await click(ids[0]);
  await until(`${S}.selected === ${JSON.stringify(ids[0])}`);
  await expect([], 0, 'plain click');
  await click(ids[3], SHIFT);
  await expect([0, 1, 2, 3], 0, 'Shift+click from the open one');
  same(await evaluate(`document.querySelector('.ml-bulk span').textContent`), await evaluate(`import('/src/i18n/index.ts').then((m) => m.t('mail.list.selected', { n: 4 }))`), 'the header says how many');
  same(await evaluate(`String(getSelection())`), '', 'no text is selected');
  await click(ids[1], SHIFT);
  await expect([0, 1], 0, 'a shorter range from the same start');
  await click(ids[3], CTRL);
  await expect([0, 1, 3], 0, 'Ctrl+click adds');
  await click(ids[5], CTRL | SHIFT);
  await expect([0, 1, 3, 4, 5], 0, 'Ctrl+Shift+click adds a range');
  await click(ids[4], CTRL);
  await expect([0, 1, 3, 5], 0, 'Ctrl+click takes out');

  // the circles collect too, and Shift adds the rows in between
  await evaluate(`${S}.setChecked([])`);
  await click(ids[1], 0, '.ml-lead');
  await expect([1], 0, 'circle');
  await click(ids[3], SHIFT, '.ml-lead');
  await expect([1, 2, 3], 0, 'Shift+click on a circle');

  // after Clear the open conversation counts as selected
  await evaluate(`${S}.setChecked([])`);
  await click(ids[2], CTRL);
  await expect([0, 2], 0, 'Ctrl+click next to the open one');
  // two quick Ctrl+clicks: out and in again, no window (popoutOpen with a true 4th argument only brings an open window forward)
  await evaluate(`import('/src/api.ts').then(({ api }) => { window.__wins = 0; const was = api.popoutOpen; api.popoutOpen = (...a) => (a[3] || window.__wins++, was(...a)); })`);
  await click(ids[2], CTRL, '.subject', 2);
  await expect([0, 2], 0, 'two quick Ctrl+clicks');
  same(await evaluate('window.__wins'), 0, 'two quick Ctrl+clicks open no window');

  // an action takes the whole range
  await evaluate(`${S}.setChecked([])`);
  await click(ids[2], SHIFT);
  await expect([0, 1, 2], 0, 'range before Delete');
  await cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 });
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 });
  await until(`!${S}.threads.some((t) => ${JSON.stringify(ids.slice(0, 3))}.includes(t.threadId))`);
  same(await evaluate(`${S}.threads.some((t) => t.threadId === ${JSON.stringify(ids[3])})`), true, 'the row after the range stays');

  // Drafts: selecting opens no draft
  for (const subject of ['Draft one', 'Draft two']) await evaluate(`window.__TAURI_INTERNALS__.invoke('save_draft', { draft: { accountId: 'a1', to: ['alice@fabrikam.com'], cc: [], bcc: [], subject: '${subject}', html: '<p>x</p>', text: 'x', references: [], attachments: [], inline: [] }, replaces: null }).then(() => 1)`);
  await evaluate(`(() => { const s = ${S}; s.setView('drafts', null); return 1; })()`);
  await until(`${S}.folder === 'drafts' && !${S}.loading`);
  await sleep(300);
  const drafts = await evaluate(`${S}.threads.map((t) => t.threadId)`);
  same(drafts.length, 2, 'two drafts');
  await evaluate('window.__wins = 0');
  await click(drafts[0], SHIFT);
  const s = await state();
  same([s.checked, s.compose, await evaluate('window.__wins')], [[0], false, 0], 'Shift+click on a draft selects it');
  await click(drafts[1], SHIFT);
  same((await state()).checked, [0, 1], 'Shift+click on the next draft: both');
  await click(drafts[1]);
  await until(`!!${S}.compose`);
  same(await evaluate('window.__wins'), 0, 'a plain click opens the draft in the pane');
} catch (e) {
  failures.push(String(e?.stack ?? e));
  console.error(e);
} finally {
  await H.shutdown();
}
if (failures.length) { console.error(`test-row-select-ui: FAILED (${failures.length} of ${checks})`); process.exit(1); }
console.log(`test-row-select-ui: ok (${checks} checks)`);
process.exit(0);
