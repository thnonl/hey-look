// Attachment navigation in a conversation: the number on a message head, the list of the conversation and the jump to the "Attachments" block of a message.
// Everything comes from MessageFull.attachments that is already in memory; nothing here asks the backend.
import type { AttMeta } from "./api";

/** The files the strip shows as cards: pictures placed in the body are not counted (they are the "N pictures" chip). A locked encrypted message has no known files yet. */
export function attCardCount(atts: readonly Pick<AttMeta, "inline" | "referenced">[], locked: boolean): number {
  if (locked) return 0;
  let n = 0;
  for (const a of atts) if (!(a.inline && a.referenced)) n++;
  return n;
}

/** What the marker shows: the number, "99+" above 99. */
export function attCountText(n: number): string {
  return n > 99 ? "99+" : String(n);
}

/** The messages of a conversation that have files (oldest first, as the conversation is) and the sum of their files. One pass, no per-row work. */
export function attOverview<T extends { id: string }>(messages: readonly T[], countOf: (m: T) => number): { rows: { m: T; n: number }[]; total: number } {
  const rows: { m: T; n: number }[] = [];
  let total = 0;
  for (const m of messages) {
    const n = countOf(m);
    if (n > 0) {
      rows.push({ m, n });
      total += n;
    }
  }
  return { rows, total };
}

/** The sender in a menu row is cut with an ellipsis so that the date and the count stay whole. */
export function shortWho(who: string, max = 24): string {
  const chars = [...who];
  return chars.length > max ? `${chars.slice(0, max - 1).join("").trimEnd()}…` : who;
}

const FLASH_MS = 1600;
const GIVE_UP_MS = 2000;
const REALIGN_MS = 1500;
const TOP_GAP = 12;
const FLASH = "att-flash";

let current: { stop: () => void } | null = null;

/** Drop a jump that is waiting or settling (another jump, another conversation, the pane going away). The highlight ends with it. */
export function cancelAttJump(): void {
  current?.stop();
  current = null;
}

const strip = (id: string) => document.querySelector<HTMLElement>(`[data-att-for="${CSS.escape(id)}"]`);
const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const gapOf = (el: HTMLElement, pane: HTMLElement) => el.getBoundingClientRect().top - pane.getBoundingClientRect().top;

/**
 * Brings the Attachments block of message `id` to the top of the reading area (12 px below it), highlights it for 1.6 s and moves focus into it.
 * The strip may not be there yet (the message was just opened): the jump waits for it up to 2 s and then gives up silently. `alive` says whether the
 * message is still in the conversation; when it is not, the jump is dropped. While the mail frame is still sizing, the position is corrected for
 * 1.5 s, but never after the person has scrolled (wheel, key, drag, touch).
 */
export function jumpToAttachments(id: string, alive: () => boolean): void {
  cancelAttJump();
  let stopped = false;
  let raf = 0;
  let flashTimer: ReturnType<typeof setTimeout> | undefined;
  let flashEl: HTMLElement | null = null;
  let pane: HTMLElement | null = null;
  const touched = () => stop(true);
  const events = ["wheel", "keydown", "pointerdown", "touchstart"] as const;
  const stop = (keepFlash: boolean) => {
    if (stopped && keepFlash) return;
    stopped = true;
    cancelAnimationFrame(raf);
    if (pane) for (const e of events) pane.removeEventListener(e, touched);
    if (!keepFlash) {
      clearTimeout(flashTimer);
      flashEl?.classList.remove(FLASH);
    }
  };
  current = { stop: () => { stop(false); } };

  const t0 = performance.now();
  const find = () => {
    if (stopped) return;
    if (!alive()) return cancelAttJump();
    const el = strip(id);
    const body = el?.closest<HTMLElement>(".rp-body") ?? null;
    if (!el || !body) {
      if (performance.now() - t0 > GIVE_UP_MS) return cancelAttJump();
      raf = requestAnimationFrame(find);
      return;
    }
    land(el, body);
  };

  const land = (el: HTMLElement, body: HTMLElement) => {
    pane = body;
    const want = () => body.scrollTop + gapOf(el, body) - TOP_GAP;
    const far = Math.abs(want() - body.scrollTop) > body.clientHeight * 3;
    const smooth = !reduced() && !far;
    body.scrollTo({ top: want(), behavior: smooth ? "smooth" : "auto" });
    for (const e of events) body.addEventListener(e, touched, { passive: true });
    flashEl = el;
    el.classList.add(FLASH);
    flashTimer = setTimeout(() => el.classList.remove(FLASH), FLASH_MS);
    el.focus({ preventScroll: true });
    // a mail frame that is still growing moves the block: align again, once the smooth scroll has had its time
    const start = performance.now();
    const settle = () => {
      if (stopped) return;
      if (!alive() || !el.isConnected) return cancelAttJump();
      const age = performance.now() - start;
      if (age > REALIGN_MS) return stop(true);
      if (age > (smooth ? 450 : 0) && Math.abs(gapOf(el, body) - TOP_GAP) > 2) {
        const top = want();
        if (Math.abs(top - body.scrollTop) > 1) body.scrollTo({ top, behavior: "auto" });
      }
      raf = requestAnimationFrame(settle);
    };
    raf = requestAnimationFrame(settle);
  };

  find();
}
