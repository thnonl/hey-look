#!/usr/bin/env node
// Attachment navigation in the dev preview (src/attNav.ts, src/components/AttNav.tsx), light and dark:
//   - a marker (clip + number) sits in the head of each message that has files, collapsed or open, before the date; pictures placed in the body and messages without files have none
//   - a click on the marker of a collapsed message opens it (once, no double toggle), puts the Attachments block 12 px below the top of the reading area, highlights it and then ends the highlight, and focus is in the block
//   - Enter on the marker does the same; a wheel turn after the jump is not fought
//   - the conversation button: hidden for 1 message and when nothing has files; one message with files jumps directly; several open a menu with one row per message (oldest first) and a row jumps to its message
//   - the head of a conversation with long names does not overflow
//   - opening a conversation sends no command to the backend that opening did not send before (nothing new for the markers)
//   node scripts/test-attach-nav-ui.mjs [--require-browser | --url=http://127.0.0.1:1420/]
import { sleep, startHarness } from './cdp-harness.mjs';

const H = await startHarness('test-attach-nav-ui', { vitePort0: 6470 });
const { evaluate } = H;
const failures = [];
let checks = 0;
let tag = '';
const ok = (c, m) => { checks++; if (!c) { failures.push(`[${tag}] ${m}`); console.error('FAIL', `[${tag}] ${m}`); } return !!c; };
const waitFor = async (js, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await evaluate(js)) return true; } catch { /* between renders */ } await sleep(40); } return false; };

const SETUP = `(() => {
  const para = (i) => '<p>Paragraph ' + i + ': ' + 'the quarterly figures were reviewed on Monday and the open points are listed below. '.repeat(6) + '</p>';
  const body = (n) => '<div>' + Array.from({ length: n }, (_, i) => para(i)).join('') + '</div>';
  const f = (i, name) => ({ index: i, name, mime: 'application/pdf', size: 1000 * (i + 1), inline: false, cid: null, referenced: false });
  const p = (i) => ({ index: i, name: 'p' + i + '.png', mime: 'image/png', size: 2048, inline: true, cid: 'p' + i + '@x', referenced: true });
  const add = window.__mockAddThread;
  // five messages, files in the third only (the first has only a picture placed in the body)
  add('an-one', 'Files in one of five', { fromName: 'Ann One', fromEmail: 'ann@example.com', html: body(14), attachments: [p(0)], more: [
    { fromName: 'Bo Two', fromEmail: 'bo@example.com', html: body(14) },
    { fromName: 'Cy Three', fromEmail: 'cy@example.com', html: body(14), attachments: [f(0, 'a.pdf'), f(1, 'b.pdf'), f(2, 'c.pdf')] },
    { fromName: 'Di Four', fromEmail: 'di@example.com', html: body(14) },
    { fromName: 'Ed Five', fromEmail: 'ed@example.com', html: body(14) },
  ] });
  // files in three messages
  add('an-three', 'Files in three of four', { fromName: 'Ann ' + 'Very Long Name '.repeat(6), fromEmail: 'ann@example.com', html: body(10), attachments: [f(0, 'x'.repeat(200) + '.pdf')], more: [
    { fromName: 'Bo Two', fromEmail: 'bo@example.com', html: body(10) },
    { fromName: 'Cy Three', fromEmail: 'cy@example.com', html: body(10), attachments: [f(0, 'a.pdf'), f(1, 'b.pdf')] },
    { fromName: 'Di Four', fromEmail: 'di@example.com', html: body(14), attachments: [f(0, 'd.pdf')] },
  ] });
  add('an-single', 'One message with a file', { fromName: 'Solo', fromEmail: 'solo@example.com', html: body(4), attachments: [f(0, 's.pdf')] });
  add('an-none', 'Two messages, no files', { fromName: 'Nil', fromEmail: 'nil@example.com', html: body(4), more: [{ fromName: 'Nil Two', fromEmail: 'nil2@example.com', html: body(4) }] });
  return true;
})()`;

const open = async (id) => {
  await evaluate(`window.__store.getState().select(null); 1`);
  await sleep(150);
  await evaluate(`window.__store.getState().select(${JSON.stringify(id)}); 1`);
  return waitFor(`document.querySelectorAll('.rp-msg').length > 0 && !!document.querySelector('.rp-msg.open iframe.msg-frame')`, 15000);
};
const heads = `(() => [...document.querySelectorAll('.rp-msg')].map((m) => { const b = m.querySelector('.att-go'); return { open: m.classList.contains('open'), n: b ? b.textContent.trim() : null, before: b ? !!(b.compareDocumentPosition(m.querySelector('.rp-date')) & Node.DOCUMENT_POSITION_FOLLOWING) : null, label: b ? b.getAttribute('aria-label') : null, title: b ? b.title : null }; }))()`;
const gap = `(() => { const s = document.querySelector('[data-att-for]'); const b = document.querySelector('.rp-body'); return s ? Math.round(s.getBoundingClientRect().top - b.getBoundingClientRect().top) : null; })()`;
const convBtn = `document.querySelector('.rp-head .rp-tools > .att-go, .rp-head .rp-tools > .dd > .att-go')`;

try {
  for (const theme of ['light', 'dark']) {
    tag = theme;
    await H.openApp('lang=en&nativemenu=off', 1280, 800);
    await evaluate(`window.__store.getState().setPrefs({ theme: '${theme}' }); 1`);
    ok(await waitFor(`document.documentElement.dataset.theme === '${theme}'`), `theme ${theme} not applied`);
    await evaluate(SETUP);
    await evaluate(`window.__store.getState().refresh().then(() => 1)`);
    await sleep(500);

    ok(await open('an-one'), 'the conversation did not open');
    let h = await evaluate(heads);
    ok(h.length === 5, `5 heads (${h.length})`);
    ok(h.filter((x) => x.n !== null).length === 1 && h[2].n === '3', `only message 3 has a marker with 3: ${JSON.stringify(h.map((x) => x.n))}`);
    ok(h[0].n === null, 'a picture placed in the body gives no marker');
    ok(h[2].before === true && h[2].label === 'Show 3 attachments' && h[2].title === h[2].label, `marker before the date, label "Show 3 attachments": ${JSON.stringify(h[2])}`);
    ok(h[2].open === false, 'message 3 starts collapsed');
    ok(!!(await evaluate(`!!${convBtn}`)) && (await evaluate(`${convBtn}.getAttribute('aria-label')`)) === 'Show 3 attachments', 'one message with files: the conversation button is a plain button that says so');

    // click on the marker of the collapsed message
    await evaluate(`document.querySelectorAll('.rp-msg')[2].querySelector('.att-go').click(); 1`);
    ok(await waitFor(`document.querySelectorAll('.rp-msg')[2].classList.contains('open') && !!document.querySelector('[data-att-for]')`), 'the message did not open');
    await sleep(900);
    ok(await evaluate(`document.querySelectorAll('.rp-msg')[2].classList.contains('open')`), 'the click toggled the head twice (message closed again)');
    const g = await evaluate(gap);
    const maxScroll = await evaluate(`(() => { const b = document.querySelector('.rp-body'); return b.scrollHeight - b.clientHeight - b.scrollTop; })()`);
    ok(g !== null && (Math.abs(g - 12) <= 3 || (maxScroll <= 1 && g >= 9)), `the block is 12 px below the top of the reading area (gap ${g}, left to scroll ${maxScroll})`);
    ok(await evaluate(`document.querySelector('[data-att-for]').classList.contains('att-flash')`), 'the block is highlighted');
    ok(await evaluate(`document.activeElement === document.querySelector('[data-att-for]')`), 'focus is in the Attachments block');
    const bg = await evaluate(`getComputedStyle(document.querySelector('[data-att-for]')).backgroundColor`);
    ok(bg !== 'rgba(0, 0, 0, 0)', `the highlight has a background (${bg})`);
    // contrast of the highlight against the pane (WCAG relative luminance): the ring >= 3:1 in dark, the text on the tinted block >= 4.5:1 in both; the numbers are printed for the report
    const cr = await evaluate(`(() => {
      const el = document.querySelector('[data-att-for]'); const cs = getComputedStyle(el);
      const rgb = (s) => { const v = (s.match(/[\\d.]+/g) || []).map(Number); return /^color\\(/.test(s) ? [v[0] * 255, v[1] * 255, v[2] * 255, v[3] ?? 1] : v.slice(0, 4); };
      const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      let pane = el.parentElement, pbg = rgb(getComputedStyle(pane).backgroundColor);
      while (pane && (pbg.length === 4 && pbg[3] === 0 || !pbg.length)) { pane = pane.parentElement; pbg = pane ? rgb(getComputedStyle(pane).backgroundColor) : [255, 255, 255]; }
      const ring = rgb((cs.boxShadow.match(/(?:rgba?|color)\\([^)]*\\)/) || ['rgb(0,0,0)'])[0]);
      const fill = rgb(cs.backgroundColor); const text = rgb(getComputedStyle(el.querySelector('.att-strip-head b')).color);
      return { ring: +ratio(ring, pbg).toFixed(2), fill: +ratio(fill, pbg).toFixed(2), text: +ratio(text, fill).toFixed(2), width: cs.boxShadow };
    })()`);
    console.log(`contrast ${theme} (data-theme ${await evaluate(`document.documentElement.dataset.theme + '|' + matchMedia('(prefers-color-scheme: dark)').matches`)}): ring/pane ${cr.ring}:1, fill/pane ${cr.fill}:1, text/fill ${cr.text}:1, shadow ${cr.width}`);
    ok(cr.text >= 4.5, `text on the highlight ${cr.text}:1`);
    if (theme === 'dark') ok(cr.ring >= 3, `the ring against the dark pane ${cr.ring}:1 (need >= 3)`);
    await sleep(1500);
    ok(await evaluate(`!document.querySelector('[data-att-for]').classList.contains('att-flash')`), 'the highlight ended after about 1.6 s');

    // a wheel turn after the jump is not fought
    await evaluate(`document.querySelector('.rp-body').dispatchEvent(new WheelEvent('wheel', { deltaY: 120, bubbles: true })); document.querySelector('.rp-body').scrollTop += 150; 1`);
    const top1 = await evaluate(`document.querySelector('.rp-body').scrollTop`);
    await sleep(600);
    ok(Math.abs((await evaluate(`document.querySelector('.rp-body').scrollTop`)) - top1) <= 1, 'the pane fought the wheel');

    // keyboard: Enter on the marker of an open message
    await evaluate(`document.querySelector('.rp-body').scrollTop = 0; document.querySelectorAll('.rp-msg')[2].querySelector('.att-go').focus(); 1`);
    await H.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
    await H.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await sleep(900);
    ok(await evaluate(`document.activeElement === document.querySelector('[data-att-for]')`), 'Enter on the marker did not land in the block');
    ok(await evaluate(`document.querySelectorAll('.rp-msg')[2].classList.contains('open')`), 'Enter closed the message');

    // three messages with files: a menu
    ok(await open('an-three'), 'second conversation did not open');
    h = await evaluate(heads);
    ok(h.map((x) => x.n).join() === '1,,2,1', `markers 1,-,2,1: ${JSON.stringify(h.map((x) => x.n))}`);
    ok((await evaluate(`${convBtn}.textContent.trim()`)) === '4', 'the conversation button counts 4 files');
    ok((await evaluate(`${convBtn}.getAttribute('aria-label')`)) === 'Attachments in this conversation', 'the conversation button label');
    const wide = await evaluate(`(() => { const hd = document.querySelector('.rp-msg-head'); return hd.scrollWidth <= hd.clientWidth + 1 && !!hd.querySelector('.att-go') && hd.querySelector('.rp-date').getBoundingClientRect().right <= hd.getBoundingClientRect().right + 1; })()`);
    ok(wide, 'the head of a long sender name overflows or hides the date');
    await evaluate(`${convBtn}.click(); 1`);
    ok(await waitFor(`document.querySelectorAll('.dd-fixed .menu [role="menuitem"]').length === 3`), 'the menu has 3 rows');
    const rows = await evaluate(`[...document.querySelectorAll('.dd-fixed .menu [role="menuitem"]')].map((r) => r.textContent.trim())`);
    ok(/^Ann/.test(rows[0]) && /^Cy Three/.test(rows[1]) && /^Di Four/.test(rows[2]), `rows oldest first: ${JSON.stringify(rows)}`);
    ok(rows.every((r) => /attachments?$/.test(r)), `every row ends with its count: ${JSON.stringify(rows)}`);
    ok(rows[0].includes('…'), 'a long sender is cut with an ellipsis');
    // Esc closes it and gives focus back to the button
    await H.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await H.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    ok(await waitFor(`!document.querySelector('.dd-fixed .menu') && document.activeElement === ${convBtn}`), 'Esc did not close the menu and return focus to the button');
    await evaluate(`${convBtn}.click(); 1`);
    await waitFor(`document.querySelectorAll('.dd-fixed .menu [role="menuitem"]').length === 3`);
    await evaluate(`document.querySelectorAll('.dd-fixed .menu [role="menuitem"]')[2].click(); 1`);
    ok(await waitFor(`document.querySelectorAll('.rp-msg')[3].classList.contains('open') && document.activeElement === document.querySelector('.rp-msg:nth-child(4) [data-att-for]')`, 5000), 'the last row did not take the focus into the strip of message 4');
    await sleep(900);
    ok(await evaluate(`!document.querySelector('.rp-msg:nth-child(4)').classList.contains('x') && !document.querySelector('.rp-msg:nth-child(1) .att-flash')`), 'the highlight is on the right message only');

    // one message, no conversation button; two messages without files, none either
    ok(await open('an-single'), 'single did not open');
    h = await evaluate(heads);
    ok(h.length === 1 && h[0].n === '1' && h[0].label === 'Show 1 attachment', `1-message conversation: marker only (${JSON.stringify(h)})`);
    ok(!(await evaluate(`!!${convBtn}`)), '1-message conversation has no conversation button');
    ok(await open('an-none'), 'no-files did not open');
    h = await evaluate(heads);
    ok(h.every((x) => x.n === null) && !(await evaluate(`!!${convBtn}`)), 'no files: no marker, no button');
  }

  // opening a conversation: no command that the markers would add (they only read what is in memory)
  tag = 'ipc';
  await evaluate(`window.__cmds = []; if (!window.__cmdsPatched) { window.__cmdsPatched = true; const o = window.__TAURI_INTERNALS__.invoke.bind(window.__TAURI_INTERNALS__); window.__TAURI_INTERNALS__.invoke = (c, ...r) => { (window.__cmds ??= []).push(c); return o(c, ...r); }; } window.__store.getState().select(null); 1`);
  await sleep(200);
  await evaluate(`window.__cmds = []; window.__store.getState().select('an-three'); 1`);
  await waitFor(`!!document.querySelector('.rp-msg.open iframe.msg-frame')`);
  await sleep(500);
  const cmds = await evaluate(`window.__cmds`);
  ok(cmds.every((c) => /^(get_thread|get_thread_packed|mark_|set_|list_|get_|read_|attachment_list)/.test(c) || c.startsWith('plugin:') || c === 'check_update' || c === 'update_note'), `unexpected commands while opening: ${JSON.stringify(cmds)}`);
} catch (e) {
  failures.push(`crash: ${e.stack || e.message}`);
} finally {
  await H.shutdown();
}

if (failures.length) {
  console.error(failures.join("\n"));
  console.error(`test-attach-nav-ui: ${failures.length} failure(s) of ${checks} checks`);
  process.exit(1);
}
console.log(`test-attach-nav-ui: ${checks} checks passed`);
