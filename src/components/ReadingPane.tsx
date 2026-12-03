import { unsubscribeMailto } from "../unsubscribeMailto";
import { ALT_MIN_HEIGHT, fitHiddenBox, fitHiddenBoxes, hiddenPictureBox, setPictureBoxState, type PictureBoxState, type PictureBoxTexts } from "../blockedPicture";
import { dropSrcsets, firstSrcsetUrl, isSchemeSource, pictureAddress, remoteUrl, settleSources } from "../pictureSrcset";
import { cachedImage, hasCachedImage, loadRemoteImages } from "../remoteImages";
import { frameCsp, frameSandbox } from "../frameSandbox";
import { openUpdateLink } from "../updates";
import { guardFrame, type PictureMenu } from "../contextGuard";
import { isMacControlClick } from "../contextPolicy";
import { guardFrameQuitKey } from "../quitKey";
import { createPortal } from "react-dom";
import { Archive, Clock, ExternalLink, Info, Flag, Forward, MailX, MoreHorizontal, Moon, Pin, Reply, ReplyAll, Sparkles, Sun, Trash2, ChevronsDownUp, ChevronsUpDown, Mail, ShieldAlert, AlertTriangle } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { mailFrameStats, writeMailDocument } from "../mailFrame";
import { aiAvailability } from "../aiAvailability";
import { forward, mailtoCompose, replyTo } from "../actions";
import { useAnswerBusy } from "../answerBusy";
import { answerKey } from "../popout/entry";
import { startCompose } from "../popout/composeOpen";
import { shiftNow } from "../popout/modifier";
import { api, MessageFull } from "../api";
import { copyToClipboard } from "../open";
import { openRuleFor } from "../ruleOpen";
import { revealSaved } from "../reveal";
import { mailKey, setMailDark, taggedMailDocument } from "../darkMail";
import { LANGS, t, type Key, type Lang } from "../i18n";
import { useLang, useT } from "../i18n/react";
import { PictureBar } from "./PictureBar";
import { PIC_IDLE, stepProgress, watchPictures } from "../pictureProgress";
import { fmtNumber } from "../i18n/format";
import { tx } from "../i18n/rich";
import { DARK_CANVAS, frameBaseCss, frameRootClass, pressCanvas } from "../mailCanvas";
import { useAppDark } from "../useAppDark";
import { FAILED_PICTURE_RETRY_SVG, HIDDEN_PICTURE_DARK_CSS, HIDDEN_PICTURE_SHIELD_SVG, MAIL_FRAME_CSS, MAIL_FRAME_LOADING_CSS } from "../mailFrameCss";
import { reapply as reapplyColorScheme, rewriteMailHtml } from "../colorSchemeMedia";
import { eff } from "../prefs";
import { addNoAuto, addTrusted, canOffer, ensureTrustedLoaded, normSender, noticeState, remoteAllowed, remoteAllowedFor, removeNoAuto, removeTrusted, useTrusted, type RemoteInput } from "../trustedSenders";
import { CONFIDENTIAL_FRAME_CSS, lockDocument, useContentProtection } from "../protect";
import { accountsOf, canMoveToJunk } from "../junk";
import { friendlyError, useStore } from "../store";
import { folderNameOf } from "../attachName";
import { linkWarning } from "../linkCheck";
import { cancelTranslation, dismissTranslation, jobErrorText, startTranslation } from "../translate";
import { MAX_CHARS } from "../translateChunks";
import { summaryBody } from "../summaryText";
import { elapsedLabel, jobFor, slowHint, type TranslateJob } from "../translateJobs";
import { useAiSlot } from "../useAiSlot";
import { aiReady, clearAiProblem, leaveAiContext, openAiSettings, showAiNotSetUp, showAiProblem } from "../aiGuide";
import { classifyAiError } from "../aiProblem";
import { fmtFull, fmtSize, plainToHtml, sanitizeHtml, snoozePresets, subjectText } from "../util";
import { AttachmentStrip, Lightbox, LbItem } from "./Attachments";
import { AttConvButton, AttMarker, attCount, useAttGo } from "./AttNav";
import { InviteCard } from "./InviteCard";
import { osNow } from "../platform";
import { confNoteKey } from "../confNote";
import { EmptyState } from "./overlays";
import { useDelayedFlag } from "../delayedFlag";
import { hlMark } from "../perfMarks";
import { printFrame, usePrinting } from "../printStatus";
import { useMacPrint } from "../macMenu";
import { printFrameNative, printOpenMessage, setPrintSource } from "../printNative";
import { pendingToast } from "../pendingToast";
import { announceFrame, isHeavy, RpBody, useCanvasDark, useOpeningPending } from "../openStatus";
import { ImportanceMark } from "./Importance";
import { EncCard, importKeyFromMessage, isKeyAttachment, needsCard, SecBadges } from "./Pgp";
import { Avatar, Dropdown, useOutside } from "./ui";
import { openReader } from "../popout/openReader";
import { diag, diagState, nowMs } from "../popout/readerDiag";
import { readerAllowed } from "../popout/readerLogic";

/**
 * Free height of the reading pane from the top of this frame down (pane viewport minus everything above the frame
 * and the reply row / padding below it). The frame never gets shorter than this, so a short mail fills the empty
 * pane from the first paint instead of opening tall and shrinking, and only a taller mail makes the pane scroll.
 */
function fillHeight(frame: HTMLIFrameElement): number {
  const pane = frame.closest<HTMLElement>(".rp-body");
  const last = pane?.lastElementChild;
  if (!pane || !last) return 0;
  const f = frame.getBoundingClientRect();
  const top = f.top - pane.getBoundingClientRect().top + pane.scrollTop;
  const below = last.getBoundingClientRect().bottom - f.bottom + parseFloat(getComputedStyle(pane).paddingBottom);
  return Math.max(0, Math.floor(pane.clientHeight - top - below));
}

/** Smallest scale a wide mail is shrunk to (14px text stays about 8.5px). */
const MIN_ZOOM = 0.6;

// Last measured content height per message: reopening a mail starts at its real height.
const heightCache = new Map<string, number>();
const HEIGHTS_MAX = 500;
function rememberHeight(id: string, h: number): void {
  heightCache.delete(id);
  heightCache.set(id, h);
  if (heightCache.size > HEIGHTS_MAX) heightCache.delete(heightCache.keys().next().value as string);
}

function remoteImageUrls(html: string): string[] {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const urls = new Set<string>();
  // an <img> with a srcset only is fetched by its first candidate (sanitizeHtml makes that its src, the same rule)
  doc.querySelectorAll("img[src], img[srcset]").forEach((i) => {
    const u = pictureAddress(i.getAttribute("src"), i.getAttribute("srcset"));
    if (/^https?:\/\//i.test(u)) urls.add(u);
  });
  // the picture of a dark-mode <source> (media with prefers-color-scheme) is fetched too, so the frame can show it when its media matches
  doc.querySelectorAll("picture > source[srcset]").forEach((s) => {
    if (!isSchemeSource(s)) return;
    const u = remoteUrl(firstSrcsetUrl(s.getAttribute("srcset")));
    if (u) urls.add(u);
  });
  return Array.from(urls);
}

/**
 * The HTML the frame shows, kept with the cleaned result it was made from. The main page gets a new message object whenever a reader window marks the mail read, a sync or a refresh
 * reads the conversation again, and building this parses and serialises the whole mail (pictureHtml, inlineImages): for a 2 MB mail that leaves a parsed document of several MB behind
 * on every one of those, and WebKit collects such documents late (Mac round 13: the main page grew by about 5 MB per reader window opened on the same 2 MB mail). With the same inputs the
 * same string comes back and nothing is parsed. One entry per cleaned result; the result is dropped from CLEANED by size and count, and the entry goes with it.
 */
const SHOWN = new WeakMap<object, { key: string; html: string; pending: number }>();
function shownHtml(clean: { html: string }, allowed: boolean, settled: boolean, done: ReadonlySet<string>, m: MessageFull, loaded: Record<string, string>, state: Record<string, { status: "loading" | "failed"; error?: string }>, lang: string, version: number, shown: Record<string, string>, fresh: (key: string) => boolean): { html: string; pending: number } {
  const key = [
    allowed ? 1 : 0,
    allowed && settled ? 1 : 0,
    allowed ? version : 0,
    lang,
    m.attachments.filter((a) => a.cid).map((a) => `${a.cid}:${a.name}:${a.size}`).join(","),
    Object.entries(loaded).map(([k, v]) => `${k}:${v.length}`).join(","),
    Object.entries(state).map(([k, v]) => `${k}:${v.status}:${v.error ?? ""}`).join(","),
    Object.entries(shown).map(([k, v]) => `${k}:${v.length}`).join(","),
  ].join("|");
  const hit = SHOWN.get(clean);
  if (hit && hit.key === key) return hit;
  const out = pictureHtml(allowed ? inlineImages(clean.html, settled, done, fresh) : clean.html, m, loaded, state, shown, fresh);
  SHOWN.set(clean, { key, ...out });
  return out;
}

/** The words of a hidden-picture box that is loading its picture or failed to (UX-1 of 1.0.12; the keys are the ones of the box and of the inline pictures, no new text). */
function pictureBoxTexts(state: PictureBoxState, alt: string): PictureBoxTexts {
  const showing = t("reading.pic.showing");
  const failed = t("reading.pic.failed");
  const retry = t("common.retry");
  if (state === "loading") return { main: showing, hint: "", label: alt ? `${showing} ${alt}` : showing, title: showing, status: showing };
  return { main: failed, hint: retry, label: alt ? `${alt}: ${failed} ${retry}` : `${failed} ${retry}`, title: `${failed} ${retry}`, status: failed };
}

/** Pictures the sync did not embed: loaded ones become data: URIs, the rest become click-to-load placeholders. */
function pictureHtml(html: string, m: MessageFull, loaded: Record<string, string>, state: Record<string, { status: "loading" | "failed"; error?: string }>, shown: Record<string, string>, fresh: (key: string) => boolean): { html: string; pending: number } {
  let pending = 0; // pictures that are on their way in this HTML (loading boxes, loading large pictures): the bar starts from this, before the frame has a document to count in
  const doc = new DOMParser().parseFromString(html, "text/html");
  // a remote picture that is blocked (1.0.10): a button-like box of the size the mail gave it - a shield with a picture in it, "Picture hidden for privacy", how to show it, the alt text;
  // nothing at all for a tracking pixel or a picture the mail hides itself. Enter / Space / a click show this one picture, the right-click menu has "Show all" (ReadingPane `hookDoc`).
  // A picture that was shown one by one earlier (`shown`) comes back as the picture when the frame is built again.
  const mac = osNow() === "macos";
  settleSources(doc, (u) => shown[u]); // a dark-mode <source> keeps a data: URI (fetched, or shown one by one earlier) or waits without a srcset; any other <source> is dropped
  doc.querySelectorAll("img[data-hl-blocked], img[data-hl-wait]").forEach((img) => {
    // data-hl-wait: the backend has not answered for this picture yet (the person allowed the pictures, or the rule did): the box says it is loading instead of an <img> without an address,
    // which the engines draw as a broken picture or its alt text (UX-1 of 1.0.12). data-hl-failed: the backend answered and had no picture: the box says so and offers Retry.
    const waiting = img.hasAttribute("data-hl-wait");
    const url = img.getAttribute("data-hl-src") ?? "";
    if (url && shown[url]) {
      img.removeAttribute("data-hl-blocked");
      img.removeAttribute("data-hl-src");
      img.setAttribute("src", shown[url]);
      return;
    }
    const size = hiddenPictureBox({ width: img.getAttribute("width"), height: img.getAttribute("height"), style: img.getAttribute("style"), hidden: img.hasAttribute("hidden") });
    if (size.hidden) {
      if (waiting) pending++;
      else img.remove();
      return;
    } // (a pixel that waits stays as it is: the layout does not move when it arrives)
    const alt = (img.getAttribute("alt") ?? "").trim();
    const box = doc.createElement("span");
    box.className = "hl-bp hl-bpx";
    if (!waiting) box.setAttribute("data-hl-pic", "1"); // (a box that waits is no button: no click, no menu, no focus)
    box.setAttribute("data-tier", size.tier);
    if (url) box.setAttribute("data-src", url);
    if (waiting) {
      // what it takes to put the picture where the box is without writing the frame again (patchArrivals): its address and the <img> the mail had
      const wsrc = img.getAttribute("data-hl-wsrc");
      if (wsrc) box.setAttribute("data-hl-wsrc", wsrc);
      const raw = img.outerHTML;
      if (raw.length <= 2000) box.setAttribute("data-hl-img", raw);
    }
    for (const a of ["width", "height", "style", "alt"] as const) {
      const v = img.getAttribute(a);
      if (v) box.setAttribute(`data-img-${a}`, v);
    }
    if (!waiting) {
      box.setAttribute("role", "button");
      box.setAttribute("tabindex", "0");
    } else box.setAttribute("role", "img");
    box.setAttribute("title", t("reading.pic.hidden")); // (the small and mid boxes cannot hold the whole line: the tooltip has it)
    box.setAttribute("aria-label", alt ? t("reading.pic.hiddenLabel", { alt }) : t("reading.pic.hiddenLabelNoAlt"));
    box.style.width = size.width;
    box.style.height = size.height;
    box.style.minHeight = size.minHeight;
    box.style.maxHeight = size.maxHeight;
    const ico = doc.createElement("span");
    ico.className = "hl-bp-ico";
    ico.setAttribute("aria-hidden", "true");
    ico.innerHTML = HIDDEN_PICTURE_SHIELD_SVG;
    const main = doc.createElement("span");
    main.className = "hl-bp-main";
    main.textContent = t("reading.pic.hidden");
    const hint = doc.createElement("span");
    hint.className = "hl-bp-hint";
    hint.textContent = t(mac ? "reading.pic.hiddenHintMac" : "reading.pic.hiddenHint");
    // the lines sit in an inner column: the box itself is an inline-block that clips, so its baseline is its bottom edge, like the picture that replaces it (the text below never moves)
    const inner = doc.createElement("span");
    inner.className = "hl-bp-in";
    if (size.height === "auto") inner.style.minHeight = "82px"; // (the box minimum 96 px less its padding and border: the lines stay centred in it)
    inner.append(ico, main, hint);
    box.append(inner);
    if (alt && size.tier === "full" && (size.height === "auto" || parseFloat(size.height) >= ALT_MIN_HEIGHT)) {
      const label = doc.createElement("span");
      label.className = "hl-bp-alt";
      label.textContent = alt;
      inner.append(label);
    }
    if (waiting) {
      pending++;
      setPictureBoxState(box, "loading", pictureBoxTexts("loading", alt), FAILED_PICTURE_RETRY_SVG);
    } else if (img.hasAttribute("data-hl-failed")) setPictureBoxState(box, "failed", pictureBoxTexts("failed", alt), FAILED_PICTURE_RETRY_SVG);
    img.replaceWith(box);
  });
  doc.querySelectorAll("img[src^='cid:']").forEach((img) => {
    const cid = (img.getAttribute("src") ?? "").slice(4);
    if (loaded[cid]) {
      img.setAttribute("src", loaded[cid]);
      if (fresh(`cid:${cid}`)) img.setAttribute("data-hl-new", "1");
      return;
    }
    const meta = m.attachments.find((a) => a.cid === cid);
    const ph = doc.createElement("button");
    ph.type = "button";
    ph.className = "hl-ph";
    ph.setAttribute("data-cid", cid);
    const rawImg = img.outerHTML;
    if (rawImg.length <= 2000) ph.setAttribute("data-hl-img", rawImg);
    const st = state[cid];
    if (!meta) {
      ph.disabled = true;
      ph.textContent = t("reading.pic.missing", { cid });
    } else if (st?.status === "loading") {
      pending++;
      ph.setAttribute("aria-busy", "true"); // (no spinner: the bar over the message shows the progress)
      ph.append(t("reading.pic.loading", { size: fmtSize(meta.size) }));
    } else if (st?.status === "failed") {
      ph.classList.add("bad");
      const b = doc.createElement("b");
      b.textContent = t("reading.pic.failed");
      ph.append(b, ` ${t("common.retry")}`);
    } else {
      const b = doc.createElement("b");
      b.textContent = meta.name;
      const small = doc.createElement("span");
      small.textContent = t("reading.pic.large", { size: fmtSize(meta.size) });
      ph.append(b, doc.createElement("br"), small, ` · ${t("reading.pic.show")}`);
    }
    ph.setAttribute("aria-label", meta ? t("reading.pic.showLabel", { name: meta.name, size: fmtSize(meta.size) }) : t("reading.pic.missingLabel"));
    img.replaceWith(ph);
  });
  return { html: doc.body.innerHTML, pending };
}

/** The picture that replaces a box or a placeholder of the frame: the <img> the mail had (kept in data-hl-img), else one made from the attributes the box remembers; it fades in once. */
function pictureFor(holder: HTMLElement, data: string): HTMLImageElement {
  const doc = holder.ownerDocument;
  let img: HTMLImageElement | null = null;
  const raw = holder.getAttribute("data-hl-img");
  if (raw) {
    const tpl = doc.createElement("template");
    tpl.innerHTML = raw;
    img = tpl.content.querySelector("img");
  }
  if (!img) {
    img = doc.createElement("img");
    for (const a of ["width", "height", "style", "alt"] as const) {
      const v = holder.getAttribute(`data-img-${a}`);
      if (v) img.setAttribute(a, v);
    }
  }
  for (const a of ["data-hl-wait", "data-hl-wsrc", "data-hl-blocked", "data-hl-failed", "data-hl-src"]) img.removeAttribute(a);
  img.setAttribute("src", data);
  img.setAttribute("data-hl-new", "1");
  const shown = img;
  setTimeout(() => shown.removeAttribute("data-hl-new"), 400); // (fail-safe, see the effect on the html)
  return img;
}

/**
 * Pictures that arrived (address or cid:id -> came / failed) are put into the frame document that shows the message, where their loading box or placeholder is: the frame is not written
 * again, so the pictures that are there already are not recreated and do not fade again (1.0.18; only the one that arrived fades in, once). Returns the pictures put in (their `load`
 * changes the height), or null when the document has something that cannot be done in place (a waiting box that does not know its address): the caller writes the frame then.
 */
function patchArrivals(doc: Document, arrivals: ReadonlyMap<string, boolean>, dataOf: (key: string) => string | undefined, settled = false): HTMLImageElement[] | null {
  if (doc.querySelector("img[data-hl-wait]:not([data-hl-wsrc]), .hl-bp:not([data-hl-pic]):not([data-hl-wsrc])")) return null;
  const put: HTMLImageElement[] = [];
  doc.querySelectorAll<HTMLElement>("[data-hl-wsrc], source[data-hl-srcset], .hl-ph[data-cid]").forEach((el) => {
    const key = el.hasAttribute("data-cid") ? `cid:${el.getAttribute("data-cid")}` : (el.getAttribute("data-hl-wsrc") ?? el.getAttribute("data-hl-srcset") ?? "");
    // (the backend has answered for all of them: one that no answer came in for - tried a moment ago and failed, so it was not asked again - is a failed box now, as the frame written again would show it)
    // (only the remote ones: the placeholder of a mail's own attachment - cid: - is not asked from the web, the backend's answer says nothing about it)
    const came = arrivals.get(key) ?? (settled && !key.startsWith("cid:") ? !!dataOf(key) : undefined);
    if (came === undefined) return;
    const data = came ? dataOf(key) : undefined;
    if (el.tagName === "SOURCE") {
      if (data) {
        el.setAttribute("srcset", data);
        el.removeAttribute("data-hl-srcset");
      }
    } else if (el.tagName === "IMG") {
      // a pixel that waited (no box): it gets its picture, or goes when there is none (the same as the frame written again would do)
      if (data) {
        el.setAttribute("src", data);
        el.removeAttribute("data-hl-wait");
        el.removeAttribute("data-hl-wsrc");
        el.setAttribute("data-hl-new", "1");
        setTimeout(() => el.removeAttribute("data-hl-new"), 400);
        put.push(el as HTMLImageElement);
      } else el.remove();
    } else if (el.classList.contains("hl-ph")) {
      if (data) {
        const img = pictureFor(el, data);
        el.replaceWith(img);
        put.push(img);
      } else {
        el.classList.add("bad");
        el.removeAttribute("aria-busy");
        const b = el.ownerDocument.createElement("b");
        b.textContent = t("reading.pic.failed");
        el.replaceChildren(b, ` ${t("common.retry")}`);
      }
    } else if (data) {
      const img = pictureFor(el, data);
      el.replaceWith(img);
      put.push(img);
    } else {
      el.removeAttribute("data-hl-wsrc");
      el.removeAttribute("data-hl-img");
      el.setAttribute("data-src", key);
      el.setAttribute("data-hl-pic", "1");
      setPictureBoxState(el, "failed", pictureBoxTexts("failed", el.getAttribute("data-img-alt") ?? ""), FAILED_PICTURE_RETRY_SVG);
      fitHiddenBox(el);
    }
  });
  return put;
}

let nextCleanId = 0;
const CLEAN_IDS = new WeakMap<object, number>();
/** A number for a cleaned mail (the frame is written again when it changes). */
const cleanIdOf = (c: object): number => {
  let n = CLEAN_IDS.get(c);
  if (n === undefined) CLEAN_IDS.set(c, (n = ++nextCleanId));
  return n;
};

function inlineImages(html: string, settled: boolean, done: ReadonlySet<string>, fresh: (key: string) => boolean): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("img[src]").forEach((i) => {
    const src = i.getAttribute("src") ?? "";
    const data = cachedImage(src);
    if (data) {
      i.setAttribute("src", data);
      if (fresh(src.trim().startsWith("//") ? `https:${src.trim()}` : src.trim())) i.setAttribute("data-hl-new", "1"); // (just arrived: it fades in)
      return;
    }
    // The webview never asks the sender's host for a picture (1.0.11 BUG-2: an auto-shown picture was fetched twice, by the backend and by the page): what the backend has not brought yet waits
    // without an address (data-hl-wait), and what it could not bring is a hidden-picture box (click to try again). The frame's CSP is img-src data: in every case.
    if (/^(https?:)?\/\//i.test(src.trim())) {
      const abs = src.trim().startsWith("//") ? `https:${src.trim()}` : src.trim();
      i.removeAttribute("src");
      if (settled || done.has(abs)) { // (the backend has answered for this address already, with a picture it did not bring: not for the batch, for this one - 1.0.12 BUG-2)
        i.setAttribute("data-hl-blocked", "1");
        i.setAttribute("data-hl-failed", "1");
        if (abs.length <= 4096) i.setAttribute("data-hl-src", abs);
      } else {
        i.setAttribute("data-hl-wait", "1");
        if (abs.length <= 4096) i.setAttribute("data-hl-wsrc", abs); // (the address it waits for: the picture is put in place when it arrives, see patchArrivals)
      }
    }
  });
  settleSources(doc, cachedImage);
  // the webview prefers srcset to src: a srcset left beside the data: URI would be fetched by the webview itself (CSP: broken picture)
  dropSrcsets(doc);
  return doc.body.innerHTML;
}

/**
 * Background the mail is shown on: the mail's own colours or the dark one (see darkMail.ts). In the light app theme always the original unless this session chose dark with the button
 * (a session choice, never stored); in the dark app theme the stored choice, which the button changes (WP13g, mailCanvas.ts effectiveCanvas / pressCanvas).
 */
function useCanvas() {
  const themeDark = useAppDark();
  const stored = useStore((s) => s.prefs.mailCanvas);
  const session = useStore((s) => s.mailCanvasSession);
  const setPrefs = useStore((s) => s.setPrefs);
  const setSession = useStore((s) => s.setMailCanvasSession);
  const dark = useCanvasDark();
  return {
    dark,
    toggle: () => {
      const press = pressCanvas(themeDark, stored, session);
      if (press.pref) setPrefs({ mailCanvas: press.pref });
      else if (press.session !== undefined) setSession(press.session);
    },
  };
}

/** The cleaned HTML of the last messages that were opened (W13.6 S2): opening a mail again, or switching the picture choice back, does not clean it again. Capped by count and by size. */
const CLEANED = new Map<string, { html: string; blocked: number }>();
const CLEANED_MAX = 20;
const CLEANED_CHARS = 8_000_000;
let cleanedChars = 0;
const cleanKey = (m: MessageFull, allowed: boolean) => (m.html ? `${m.id}|${allowed ? 1 : 0}|${m.html.length}` : `${m.id}|text|${m.text?.length ?? 0}`);
export const isCleaned = (m: MessageFull, allowed: boolean): boolean => CLEANED.has(cleanKey(m, allowed));
function cleanOf(m: MessageFull, allowed: boolean): { html: string; blocked: number } {
  const key = cleanKey(m, allowed);
  const hit = CLEANED.get(key);
  if (hit) {
    CLEANED.delete(key);
    CLEANED.set(key, hit); // (most recently used last)
    return hit;
  }
  hlMark("open:clean:start");
  const r = m.html ? sanitizeHtml(m.html, allowed) : { html: plainToHtml(m.text ?? ""), blocked: 0 };
  hlMark("open:clean:end");
  CLEANED.set(key, r);
  cleanedChars += r.html.length;
  while (CLEANED.size > CLEANED_MAX || (cleanedChars > CLEANED_CHARS && CLEANED.size > 1)) {
    const oldest = CLEANED.keys().next().value as string;
    cleanedChars -= CLEANED.get(oldest)?.html.length ?? 0;
    CLEANED.delete(oldest);
  }
  return r;
}

/** Paint first, then work (W13.6 S3, RULE-4): a heavy HTML body is cleaned and drawn only after the status "Opening message…" was painted. */
function AfterPaint({ wait, children }: { wait: boolean; children: React.ReactNode }) {
  const [go, setGo] = useState(!wait);
  useEffect(() => {
    if (go) return;
    let live = true;
    const fin = () => live && setGo(true);
    const raf = requestAnimationFrame(() => setTimeout(fin, 0)); // (after the frame that painted the status)
    const guard = setTimeout(fin, 120); // (a window that is not painting gets no animation frame)
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      clearTimeout(guard);
    };
  }, [go]);
  return go ? <>{children}</> : null;
}

function MessageBody({ m, frameRef, dark, onPictures }: { m: MessageFull; frameRef: React.RefObject<HTMLIFrameElement | null>; dark: boolean; onPictures: (items: { src: string; name: string }[], index: number) => void }) {
  const t = useT();
  const lang = useLang(); // the picture placeholders carry text: rebuilt when the language changes
  const prefs = useStore((s) => s.prefs);
  const setDialog = useStore((s) => s.setDialog);
  const confirm = useStore((s) => s.confirm);
  const loadRemote = eff(prefs, m.accountId, "loadRemote");
  const [allow, setAllow] = useState(false);
  // senders whose remote content always loads (1.0.10, trustedSenders.ts): the one rule decides here, in the pop-out, in print and in the quote of a reply
  const trustedSet = useTrusted((s) => s.emails);
  const noAutoSet = useTrusted((s) => s.noAuto);
  const autoOn = useTrusted((s) => s.autoOn);
  const accounts = useStore((s) => s.accounts);
  const showToast = useStore((s) => s.showToast);
  useEffect(() => ensureTrustedLoaded(), []);
  const sender = normSender(m.fromEmail);
  const rin: RemoteInput = { global: loadRemote, trusted: !!sender && trustedSet.has(sender), autoReason: m.autoReason, noAuto: !!sender && noAutoSet.has(sender), autoOn, folder: m.folder, encrypted: !!m.security?.encrypted, auth: m.auth, allow };
  const [version, setVersion] = useState(0); // bumps when images arrive from the backend
  // pictures that arrived and are not in the frame yet (address or cid:id -> came / failed): they are put into the frame in place (patchArrivals) or, when the frame has to be written
  // anyway, they are the only ones that fade in; once the frame has them they are gone from here, so a picture fades in once and a later write never fades it again
  const arrivalsRef = useRef<Map<string, boolean>>(new Map());
  const markArrival = (key: string, came: boolean) => arrivalsRef.current.set(key, came);
  const isFresh = (key: string) => arrivalsRef.current.get(key) === true;
  const frameSigRef = useRef(""); // what the frame was written for, apart from the pictures (see the layout effect that writes it)
  const frameSettledRef = useRef(false); // the frame has the "all answered" form of the pictures (a failed one is a failed box, not a loading one)
  const [picProgress, setPicProgress] = useState(PIC_IDLE); // how many pictures are on their way (the bar over the message)
  useEffect(() => {
    setPicProgress(PIC_IDLE);
    arrivalsRef.current.clear();
  }, [m.id]);
  const doneRef = useRef<Set<string>>(new Set()); // the addresses the backend has answered for (a picture or none), one by one
  const [settledFor, setSettledFor] = useState<unknown>(null); // the cleaned mail whose pictures the backend has answered for (all of them came, or failed)
  const [loadedPics, setLoadedPics] = useState<Record<string, string>>({});
  // pictures shown one by one (address -> data: URI): put into the frame in place, and remembered here so a rebuilt frame (a language change, a sync) keeps them; gone with the message
  const shownRef = useRef<Record<string, string>>({});
  const [picState, setPicState] = useState<Record<string, { status: "loading" | "failed"; error?: string }>>({});
  const allowed = remoteAllowed(rin);
  const clean = useMemo(() => cleanOf(m, allowed), [m, allowed]);
  // a message the list loads by itself shows the info line only when it has remote content: that is counted on the blocked form (cached, and only for such messages)
  const probe = allowed && !loadRemote && !allow ? cleanOf(m, false).blocked : clean.blocked;
  const notice = noticeState(rin, probe > 0, canOffer(m.fromEmail, accounts.map((a) => a.email), rin));
  const noticeRef = useRef<HTMLDivElement>(null);
  const [focusLink, setFocusLink] = useState<"add" | "stop" | null>(null);
  useEffect(() => {
    // after an add the Stop link has the focus, after a stop the add link (the link that was pressed is gone)
    if (!focusLink) return;
    const el = noticeRef.current?.querySelector<HTMLElement>(`[data-trust="${focusLink}"]`);
    if (el) {
      el.focus();
      setFocusLink(null);
    }
  }, [focusLink, notice]);
  const addSender = async () => {
    try {
      const r = await addTrusted(m.fromEmail);
      if (r === "full") return showToast(() => t("reading.trust.full", { max: 1000 }), undefined, "error");
      if (r === "invalid") return;
      focusSoon(".rp-msg.open .autoinfo-btn");
      showToast(() => t("reading.trust.added", { email: sender ?? m.fromEmail }), () => void removeSender(false), "success");
    } catch (e) {
      showToast(() => t("reading.trust.saveFailed", { error: friendlyError(e) }), undefined, "error");
    }
  };
  // "Stop showing pictures": a sender on the list leaves it; pictures that showed by the rule of the backend (written to, a well-known service) are turned off for this sender
  // (also for a sender on the list whose mail the rule would show, or Stop would change nothing); the Undo puts back what this took away
  // what the menu of a hidden picture does (ReadingPane `hookDoc` gives it to the context guard): this picture, all of them, and "always" while the notice offers it
  const picMenuRef = useRef<(box: HTMLElement) => PictureMenu>((box) => ({ box, showOne: null, showAll: () => undefined, always: null }));
  picMenuRef.current = (box) => ({
    box,
    showOne: box.getAttribute("data-src") ? () => void showOneRef.current(box) : null,
    showAll: () => setAllow(true),
    always: notice === "offer" ? () => void addSender() : null,
  });
  const removeSender = async (announce: boolean) => {
    const wasListed = notice === "auto";
    const byRule = notice === "autoWrote" || notice === "autoService" || (wasListed && !!m.autoReason && autoOn);
    try {
      if (wasListed || !byRule) await removeTrusted(m.fromEmail);
      if (byRule) {
        const r = await addNoAuto(m.fromEmail);
        if (r === "full") return showToast(() => t("reading.trust.full", { max: 1000 }), undefined, "error");
      }
      setFocusLink("add");
      const undo = async () => {
        if (wasListed) await addSender();
        else {
          try {
            await removeNoAuto(m.fromEmail);
            focusSoon(".rp-msg.open .autoinfo-btn");
          } catch (e) {
            showToast(() => t("reading.trust.saveFailed", { error: friendlyError(e) }), undefined, "error");
          }
        }
      };
      if (announce) showToast(() => t("reading.trust.removed", { email: sender ?? m.fromEmail }), () => void undo(), "info");
    } catch (e) {
      showToast(() => t("reading.trust.saveFailed", { error: friendlyError(e) }), undefined, "error");
    }
  };
  const lastHtml = useRef<string | null>(null);
  useEffect(() => {
    diagState.mountAt = nowMs();
    diag(`card mount m=${m.id}`);
    return () => diag(`card unmount m=${m.id}`);
  }, [m.id]);
  const pendingRef = useRef(0);
  const html = useMemo(
    () => {
      hlMark("open:pics:start");
      const built = shownHtml(clean, allowed, settledFor === clean, doneRef.current, m, loadedPics, picState, lang, version, shownRef.current, isFresh);
      const out = built.html;
      pendingRef.current = built.pending;
      hlMark("open:pics:end");
      diag(`html built m=${m.id} changed=${lastHtml.current !== out} len=${out.length}`); // (reader window only; logs)
      lastHtml.current = out;
      return out;
    },
    [clean, allowed, settledFor, version, m, loadedPics, picState, lang], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // The bar starts from the HTML itself, not from the frame: on WebKit the frame document is hooked late (its load waits for the pictures), the round must start with the boxes.
  // The fade-in is fail-safe: whatever the engine does with the animation, a picture that arrived is plain (visible) 400 ms later.
  useEffect(() => {
    setPicProgress((p) => stepProgress(p, pendingRef.current));
    const id = setTimeout(() => frameRef.current?.contentDocument?.querySelectorAll("img[data-hl-new]").forEach((i) => i.removeAttribute("data-hl-new")), 400);
    return () => clearTimeout(id);
  }, [html, frameRef]);

  // a picture that was not embedded at sync time: fetch it from the server (click, or by the auto-load setting)
  const loadPicture = useCallback(
    async (cid: string) => {
      setPicState((s) => ({ ...s, [cid]: { status: "loading" } }));
      try {
        const d = await api.inlineImage(m.id, cid);
        markArrival(`cid:${cid}`, true);
        setLoadedPics((s) => ({ ...s, [cid]: `data:${d.mime};base64,${d.dataBase64}` }));
        setPicState((s) => {
          const n = { ...s };
          delete n[cid];
          return n;
        });
      } catch (e) {
        markArrival(`cid:${cid}`, false);
        setPicState((s) => ({ ...s, [cid]: { status: "failed", error: friendlyError(e) } }));
      }
    },
    [m.id],
  );
  const loadRef = useRef(loadPicture);
  loadRef.current = loadPicture;
  // "Show this picture" (1.0.10): fetch exactly this address through the backend, then put the picture where the box is - in the frame itself, without writing the frame again, so the
  // scroll position and the focus stay. Every box of the same address changes. A failure is said in the box and Enter asks again.
  const showOne = useCallback(
    async (box: HTMLElement) => {
      const url = box.getAttribute("data-src");
      const doc = box.ownerDocument;
      if (!url || box.hasAttribute("data-pending")) return;
      // every box of this address says it is loading at once (one fetch serves them all); a failed one is the Retry button and comes through here again
      const mine = Array.from(doc.querySelectorAll<HTMLElement>(".hl-bp[data-src]")).filter((b) => b.getAttribute("data-src") === url);
      const setState = (state: PictureBoxState) => {
        for (const b of mine) {
          setPictureBoxState(b, state, pictureBoxTexts(state, b.getAttribute("data-img-alt") ?? ""), FAILED_PICTURE_RETRY_SVG);
          fitHiddenBox(b); // (the new lines must fit the box as it is drawn)
        }
      };
      setState("loading"); // (sets data-pending before the first await: a second press finds it)
      // the dark-mode <source>s of the same <picture> come with the picture (their address waits in data-hl-srcset): the logo has to switch on the Dark background
      const sources = Array.from(box.closest("picture")?.querySelectorAll<HTMLElement>("source[data-hl-srcset]") ?? []);
      await loadRemoteImages([url, ...sources.map((s) => s.getAttribute("data-hl-srcset") ?? "")].filter(Boolean), true);
      const data = cachedImage(url);
      if (!data) {
        setState("failed");
        return;
      }
      shownRef.current = { ...shownRef.current, [url]: data };
      for (const s of sources) {
        const su = s.getAttribute("data-hl-srcset") ?? "";
        const sd = cachedImage(su);
        if (!sd) continue;
        s.setAttribute("srcset", sd);
        s.removeAttribute("data-hl-srcset");
        shownRef.current = { ...shownRef.current, [su]: sd };
      }
      const all = Array.from(doc.querySelectorAll<HTMLElement>(".hl-bp[data-src]"));
      const after = all.find((b) => b !== box && b.getAttribute("data-src") !== url && (box.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0) ?? all.find((b) => b.getAttribute("data-src") !== url);
      for (const b of all.filter((x) => x.getAttribute("data-src") === url)) {
        const img = doc.createElement("img");
        img.setAttribute("src", data);
        for (const a of ["width", "height", "style", "alt"] as const) {
          const v = b.getAttribute(`data-img-${a}`);
          if (v) img.setAttribute(a, v);
        }
        img.setAttribute("data-hl-new", "1");
        setTimeout(() => img.removeAttribute("data-hl-new"), 400); // (fail-safe, see the effect on the html)
        b.replaceWith(img);
      }
      // the focus goes on to the next hidden picture, or stays in the message
      if (after) after.focus({ preventScroll: true });
      else frameRef.current?.focus({ preventScroll: true });
    },
    [t, frameRef],
  );
  const showOneRef = useRef(showOne);
  showOneRef.current = showOne;
  const onPicturesRef = useRef(onPictures);
  onPicturesRef.current = onPictures;

  // auto-load per the setting (2 MB each by default; 5 MB; or always), within a 10 MB budget per message
  useEffect(() => {
    const limit = prefs.inlineAutoLoadMB === 0 ? Infinity : prefs.inlineAutoLoadMB * 1024 * 1024;
    if (!m.html) return;
    let budget = 10 * 1024 * 1024;
    for (const a of m.attachments) {
      if (!(a.inline && a.referenced && a.cid) || !m.html.includes(`cid:${a.cid}`)) continue;
      if (a.size > limit || a.size > budget) continue;
      budget -= a.size;
      void loadRef.current(a.cid);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m.id, prefs.inlineAutoLoadMB]);

  // Fetch remote images in the backend instead of letting the webview contact the sender's servers.
  useEffect(() => {
    if (!allowed || !m.html) return;
    const missing = remoteImageUrls(clean.html).filter((u) => !hasCachedImage(u));
    if (missing.length === 0) {
      setSettledFor(clean);
      return;
    }
    let live = true;
    // every picture says how it went as soon as its own fetch ends (a 404 shows its failed box at once, not when the slowest picture is in); the frame is written again at most every 120 ms
    let timer: ReturnType<typeof setTimeout> | undefined;
    const repaint = () => {
      timer = undefined;
      // (nothing arrived that the frame does not have: a picture that came between the last repaint and its render was put in with that render, and this timer is its own - the HTML of a
      // bumped version only lost the "just arrived" marks then, and the frame must not be written for that)
      if (live && arrivalsRef.current.size > 0) setVersion((v) => v + 1);
    };
    doneRef.current = new Set();
    void loadRemoteImages(missing, false, (u, ok) => {
      doneRef.current.add(u);
      markArrival(u, ok);
      if (live && timer === undefined) timer = setTimeout(repaint, 120);
    }).then(() => {
      if (!live) return;
      clearTimeout(timer);
      timer = undefined;
      setVersion((v) => v + 1);
      setSettledFor(clean);
    });
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [allowed, clean, m.html]);

  // CSP inside the message frame: nothing remote ever loads in the page, with or without consent: with consent the backend fetches the pictures (loadRemoteImages) and they come in as data: URIs
  // (1.0.11 BUG-2: the old "img-src https: http:" let the page ask the sender's host a second time, with its own user agent and a Referer).
  const csp = frameCsp(allowed ? "default-src 'none'; img-src data:; style-src 'unsafe-inline'; font-src data:" : "default-src 'none'; img-src data:; style-src 'unsafe-inline'; font-src data:");
  // The base colours switch with a class on <html> (screen only, so print stays light), and the mail's own colours with
  // the sheet from darkMail.ts: toggling never reloads the frame. The frame is created already dark and hidden
  // (hm-pend) so the original colours are never painted first. The picture placeholders (.hl-ph) are ordinary mail
  // elements for the dark sheet, so they are recoloured with the rest.
  const darkNow = useRef(dark);
  darkNow.current = dark;
  const lockedNow = useRef(!!m.confidential);
  lockedNow.current = !!m.confidential;
  // The document of the frame in three pieces (head, the mail, tail): it is written into the frame (mailFrame.ts, fix35), never made one string, never an attribute.
  const docParts = useMemo(
    () => [
      `<!doctype html><html data-hm-doc${frameRootClass(darkNow.current ? "dark" : "original")}><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><base target="_blank">
    <style>${frameBaseCss()}
    ${MAIL_FRAME_CSS}
    ${lockedNow.current ? CONFIDENTIAL_FRAME_CSS : ""}
    ${MAIL_FRAME_LOADING_CSS}
    ${HIDDEN_PICTURE_DARK_CSS}</style>
    </head><body>`,
      rewriteMailHtml(html, darkNow.current),
      `<style>html,body{overflow:hidden!important;height:auto!important;min-height:0!important}</style></body></html>`,
    ],
    [html, csp, m.confidential], // eslint-disable-line react-hooks/exhaustive-deps
  );
  // the name of this document for the dark walk's cache (darkMail.ts, fix42): the same mail in a new frame is dressed again without reading a style
  const darkKey = useMemo(() => mailKey(docParts[0], docParts[1]), [docParts]);
  const darkMail = () => ({ key: darkKey, parts: docParts, frame: frameRef.current });
  const darkMailRef = useRef(darkMail);
  darkMailRef.current = darkMail;
  // macOS Print (W5.3) builds its document from the same inputs as the frame: the HTML as shown now, its CSP and the subject
  const printHtmlRef = useRef(html);
  printHtmlRef.current = html;
  const printSubject = useRef(m.subject);
  printSubject.current = m.subject;
  const printCspRef = useRef(csp);
  printCspRef.current = csp;
  useEffect(() => {
    setPrintSource(frameRef.current, () => ({ html: printHtmlRef.current, csp: printCspRef.current, subject: printSubject.current }));
  }, [frameRef]);
  // theme change or toggle on a loaded mail: recolour in place (a freshly loaded mail is handled in onLoad)
  useEffect(() => {
    const doc = frameRef.current?.contentDocument;
    if (doc?.documentElement?.hasAttribute("data-hm-doc")) {
      setMailDark(doc, dark, DARK_CANVAS, darkMailRef.current());
      // what the mail's own prefers-color-scheme rules mean follows the background (W5.5), in place: the frame is not reloaded
      reapplyColorScheme(doc, dark);
    }
  }, [dark, frameRef]);

  // Frame height follows the content, never below the free height of the pane (see fillHeight). The content is
  // measured through the body's own height: nothing is collapsed or resized while measuring, because shrinking the
  // scroll container for a moment clamps the user's scrollTop back to 0.
  const stopObserve = useRef<() => void>(() => undefined);
  const applyFill = useCallback(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const min = `${Math.max(40, fillHeight(frame))}px`;
    if (frame.style.minHeight !== min) frame.style.minHeight = min;
  }, [frameRef]);
  const measure = useCallback(() => {
    const frame = frameRef.current;
    const doc = frame?.contentDocument;
    if (!frame || !doc?.body) return;
    applyFill();
    // The reading pane is the only scroller: the mail never scrolls inside its frame. A mail wider than the pane
    // (fixed-width tables, big images) is scaled down to fit the width instead of getting a horizontal scrollbar.
    // Below MIN_ZOOM the text would be too small to read: the frame is then made wider than the pane and the reading
    // pane scrolls sideways (never the frame itself).
    // width the frame may use = the pane's content width minus the message body's own padding (not the row's width,
    // which a wide frame itself makes larger)
    const box = frame.parentElement;
    const cs = box ? getComputedStyle(box) : null;
    const rp = frame.closest<HTMLElement>(".rp-body");
    const rcs = rp ? getComputedStyle(rp) : null;
    const avail = box && cs && rp && rcs
      ? rp.clientWidth - parseFloat(rcs.paddingLeft) - parseFloat(rcs.paddingRight) - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      : frame.clientWidth;
    if (frame.dataset.avail !== String(Math.round(avail))) {
      frame.dataset.avail = String(Math.round(avail)); // the pane changed width: start again from the pane width
      frame.style.width = "";
    }
    const root = doc.documentElement;
    root.style.zoom = "";
    const natural = Math.max(root.scrollWidth, doc.body.scrollWidth);
    const fit = natural > avail + 1 ? Math.max(MIN_ZOOM, avail / natural) : 1;
    if (fit < 1) root.style.zoom = String(fit);
    fitHiddenBoxes(doc); // (the boxes of hidden pictures are judged by their size on screen, after the zoom)
    const wide = fit < 1 && natural * fit > avail + 1 ? `${Math.ceil(natural * fit)}px` : "";
    if (frame.style.width !== wide) frame.style.width = wide;
    // a wide frame widens its message row, and the header / actions stay as wide as the pane and stick to its left edge
    // (CSS: .rp-msg-head and the non-frame children of .rp-msg-body), so only the mail itself scrolls sideways
    const row = frame.closest<HTMLElement>(".rp-msg");
    const pane = frame.closest<HTMLElement>(".rp-body");
    if (row && pane) {
      const minW = wide ? `${Math.ceil(frame.getBoundingClientRect().left - row.getBoundingClientRect().left + parseFloat(wide))}px` : "";
      if (row.style.minWidth !== minW) row.style.minWidth = minW;
      const pcs = getComputedStyle(pane);
      pane.style.setProperty("--rp-cw", `${pane.clientWidth - parseFloat(pcs.paddingLeft) - parseFloat(pcs.paddingRight)}px`);
    }
    const h = Math.ceil(Math.max(doc.body.scrollHeight * (fit < 1 ? fit : 1), doc.body.getBoundingClientRect().height, root.scrollHeight > root.clientHeight ? root.scrollHeight : 0));
    // images still loading: the real height is unknown, so do not shrink below what the frame already has
    const loading = Array.from(doc.images).some((i) => !i.complete);
    const target = `${loading ? Math.max(h, frame.offsetHeight) : h}px`;
    if (h > 0 && frame.style.height !== target) {
      frame.style.height = target;
      frame.dispatchEvent(new Event("rp-measured", { bubbles: true }));
    }
    if (h > 0 && !loading) rememberHeight(m.id, h);
    if (frame.style.visibility === "hidden") {
      frame.style.visibility = ""; // first measurement done: show the mail at its final height
      hlMark("open:shown");
      announceFrame(frame, m.id); // (the status "Opening message…" of the pane ends, openStatus.tsx)
    }
  }, [frameRef, applyFill, m.id]);

  // first paint: open at the free height of the pane (no fixed 500px that then jumps)
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const fill = Math.max(40, fillHeight(frame));
    frame.style.minHeight = `${fill}px`;
    frame.style.height = `${Math.max(fill, heightCache.get(m.id) ?? 0)}px`;
    // stay invisible until the first measurement (a frame or two) so the height step after load is never seen as content jumping
    frame.style.visibility = "hidden";
    const safety = setTimeout(() => {
      if (frame.style.visibility === "hidden") {
        frame.style.visibility = "";
        announceFrame(frame, m.id);
      }
    }, 600);
    return () => clearTimeout(safety);
  }, [frameRef, m.id]);

  useEffect(() => () => stopObserve.current(), []);

  // The mail document is taken in hand (recoloured, measured, its clicks hooked) as soon as it is PARSED, not when the frame's `load` event says so: `load`
  // waits for every picture the mail asks for, and with "load remote content" on, a slow or dead image host kept the dark frame hidden (hm-pend) and blank
  // until the picture came or timed out (D-052). `onLoad` stays: it measures again once the pictures are in.
  const hooked = useRef<Document | null>(null);
  const hookDoc = () => {
    const frame = frameRef.current;
    const doc = frame?.contentDocument;
    if (!frame || !doc?.body || !doc.documentElement.hasAttribute("data-hm-doc")) return; // (not the empty document the frame starts with)
    if (hooked.current === doc) return measure(); // (the load event of a document that was hooked when it was parsed)
    hooked.current = doc;
    stopObserve.current();
    hlMark("open:dark:start");
    setMailDark(doc, darkNow.current, DARK_CANVAS, darkMailRef.current());
    hlMark("open:dark:end");
    fitHiddenBoxes(doc); // (a mid box whose line does not fit whole becomes the icon-only box)
    measure();
    // images without a height attribute (common in newsletters) only get their size once they load
    const imgs = Array.from(doc.images);
    imgs.forEach((i) => {
      i.addEventListener("load", measure);
      i.addEventListener("error", measure);
    });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(doc.body);
    // the pane itself resizing (window, splitter) changes the free height
    const pane = frame.closest(".rp-body");
    const paneRo = typeof ResizeObserver !== "undefined" && pane ? new ResizeObserver(() => measure()) : null;
    if (pane) paneRo?.observe(pane);
    window.addEventListener("resize", measure);
    void doc.fonts?.ready.then(measure);
    // show the real target on hover (set when the pointer reaches the link: no list of the mail's links, no wrapper of each of them)
    doc.addEventListener("mouseover", (e) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (a && a.title !== a.href) a.title = a.href;
    });
    // Confidential mail (1.0.7 W8.8f, decided and unchanged): a link click is the person's own action and carries no message content out, so links open as in any other message
    // (after the warning of linkCheck where it applies); remote pictures stay blocked until "Show pictures"; an email link starts a new message that does not carry the Confidential content.
    const onClick = (e: MouseEvent) => {
      if (e.type === "auxclick" && e.button !== 1) return; // (auxclick is every button but the left one: only the middle button opens a link; the right one is the menu's)
      if (isMacControlClick(osNow(), e)) return; // (macOS: Control-click is the right-click, the menu's)
      const target = e.target as HTMLElement;
      // a hidden picture: a click shows this one picture; inside a link the click stays the link's (the menu and Enter show the picture)
      const bp = target.closest?.(".hl-bp[data-hl-pic]") as HTMLElement | null;
      if (bp && !bp.closest("a")) {
        e.preventDefault();
        void showOneRef.current(bp);
        return;
      }
      const ph = target.closest?.(".hl-ph[data-cid]") as HTMLElement | null;
      if (ph) {
        e.preventDefault();
        void loadRef.current(ph.getAttribute("data-cid") ?? "");
        return;
      }
      const pic = target.closest?.("img") as HTMLImageElement | null;
      if (pic && (pic.getAttribute("src") ?? "").startsWith("data:")) {
        e.preventDefault();
        const all = Array.from(doc.querySelectorAll<HTMLImageElement>("img")).filter((i) => (i.getAttribute("src") ?? "").startsWith("data:"));
        onPicturesRef.current(all.map((i) => ({ src: i.getAttribute("src") ?? "", name: i.getAttribute("alt") || "picture" })), Math.max(0, all.indexOf(pic)));
        return;
      }
      const a = target.closest("a");
      if (!a?.href) return;
      e.preventDefault();
      const text = (a.textContent ?? "").trim();
      const warn = linkWarning(text, a.href);
      // an email link starts a new message here (W8.10; after the look-alike warning, which every link gets); any other link opens in the browser (an open that fails says so and copies the link)
      const open = () => {
        if (/^mailto:/i.test(a.href) && mailtoCompose(m, a.href, { shift: e.shiftKey })) return;
        void openUpdateLink(a.href);
      };
      if (warn) {
        void confirm({
          title: t("reading.body.linkWarnTitle"),
          body: warn.kind === "mismatch" ? t("reading.body.linkWarnBody", { text: warn.text, target: warn.target }) : warn.kind === "lookalike" ? t("reading.body.linkWarnLookalike", { target: warn.target }) : t("reading.body.linkWarnHidden", { target: warn.target }),
          confirmLabel: t("reading.body.linkWarnConfirm"),
          danger: true,
        }).then((ok) => ok && open());
      } else open();
    };
    doc.addEventListener("click", onClick);
    doc.addEventListener("auxclick", onClick); // middle click on a link opens it in the browser too (REQ-50)
    // Enter and Space on a hidden picture show it (the box is a button for the keyboard and for screen readers)
    const onPicKey = (e: KeyboardEvent) => {
      if ((e.key !== "Enter" && e.key !== " ") || e.altKey || e.ctrlKey || e.metaKey) return;
      const bp = (e.target as Element | null)?.closest?.(".hl-bp[data-hl-pic]") as HTMLElement | null;
      if (!bp) return;
      e.preventDefault();
      void showOneRef.current(bp);
    };
    doc.addEventListener("keydown", onPicKey);
    // print is always light (W5.5): the rules of the mail that follow the dark background are put back to the light ones while the page is printed
    const win = doc.defaultView;
    const beforePrint = () => void reapplyColorScheme(doc, false);
    const afterPrint = () => void reapplyColorScheme(doc, darkNow.current);
    win?.addEventListener("beforeprint", beforePrint);
    win?.addEventListener("afterprint", afterPrint);
    const unlock = lockedNow.current ? lockDocument(doc) : undefined;
    // no native webview menu in the mail either: Copy on selected text, Open link / Copy link address on a link (confidential mail has no menu at all)
    // (Confidential mail has no menu at all, but the frame still passes Ctrl+Q on Linux: a key pressed in a frame never reaches the window, D-112)
    const unguard = lockedNow.current ? guardFrameQuitKey(doc) : guardFrame(frame, doc, { search: true, picture: (box) => picMenuRef.current(box) });
    const stopPics = watchPictures(doc, (n) => setPicProgress((p) => stepProgress(p, n)));
    stopObserve.current = () => {
      stopPics();
      unlock?.();
      unguard?.();
      imgs.forEach((i) => {
        i.removeEventListener("load", measure);
        i.removeEventListener("error", measure);
      });
      ro?.disconnect();
      paneRo?.disconnect();
      window.removeEventListener("resize", measure);
      doc.removeEventListener("click", onClick);
      doc.removeEventListener("auxclick", onClick);
      doc.removeEventListener("keydown", onPicKey);
      win?.removeEventListener("beforeprint", beforePrint);
      win?.removeEventListener("afterprint", afterPrint);
    };
  };

  const onLoad = () => hookDoc();
  const hookRef = useRef(hookDoc);
  hookRef.current = hookDoc;
  // The mail is written into the frame before the first paint (a layout effect runs before the passive ones below, which hook the document). A written document keeps the frame's
  // Document object, so what the hooking remembers by identity is forgotten first (and the observers of the document that is replaced are stopped).
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    // A picture that arrives goes into the document the frame has, in place; the frame is written again for any other change (another message, the pictures allowed, the language, ...)
    const sig = `${m.id}|${allowed ? 1 : 0}|${lang}|${csp}|${m.confidential ? 1 : 0}|${cleanIdOf(clean)}|${m.attachments.filter((a) => a.cid).map((a) => `${a.cid}:${a.size}`).join(",")}`;
    const live = frame.contentDocument;
    // The last answer of the backend (settledFor) changes the HTML too, when a picture stays that no answer came for: that is also done in place, or the whole mail would be written again
    // (and, on the dark background, hidden and recoloured again) after its pictures are in.
    const settledNow = settledFor === clean;
    if (sig === frameSigRef.current && (arrivalsRef.current.size > 0 || (settledNow && !frameSettledRef.current)) && live && hooked.current === live && live.documentElement?.hasAttribute("data-hm-doc") && live.body) {
      const put = patchArrivals(live, arrivalsRef.current, (k) => (k.startsWith("cid:") ? loadedPics[k.slice(4)] : cachedImage(k)), settledNow);
      if (put) {
        frameSettledRef.current = settledNow;
        arrivalsRef.current.clear();
        put.forEach((i) => {
          i.addEventListener("load", measure);
          i.addEventListener("error", measure);
        });
        return;
      }
    }
    frameSigRef.current = sig;
    frameSettledRef.current = settledNow;
    arrivalsRef.current.clear(); // (the document written now has them: only these fade in)
    hooked.current = null;
    stopObserve.current();
    diagState.rewriteAt = nowMs();
    diag(`frame rewrite m=${m.id}`);
    // a dark mail is written with its dark rules already in it (darkMail.ts taggedMailDocument, fix44): the frame's elements are never listed or wrapped for the dark mode
    const tagged = darkNow.current ? taggedMailDocument(darkMailRef.current(), DARK_CANVAS) : null;
    if (!writeMailDocument(frame, tagged ? [tagged] : docParts)) {
      frame.srcdoc = docParts.join(""); // (no document to write into: the old way)
      mailFrameStats.fallbacks++;
    }
  }, [docParts, frameRef]);
  useLayoutEffect(() => {
    mailFrameStats.created++;
    return () => {
      mailFrameStats.removed++;
    };
  }, []);
  // watches for the document the written mail makes and hooks it once it is parsed
  useEffect(() => {
    let timer = 0;
    const t0 = Date.now();
    const look = () => {
      const doc = frameRef.current?.contentDocument;
      if (doc && doc === hooked.current) return; // (the pictures that arrived were put into this document in place: nothing to hook again)
      if (doc && doc !== hooked.current && doc.documentElement?.hasAttribute("data-hm-doc") && doc.readyState !== "loading" && doc.body) return hookRef.current();
      if (Date.now() - t0 < 10000) timer = window.setTimeout(look, 15);
    };
    look();
    // The way out of hm-pend when nothing recolours the mail is the CSS animation of the frame (mailCanvas.ts, 1.5 s), and an animation timeline stands still while the
    // window is hidden or not in front (WK-F7.02): this timer does not.
    const failsafe = window.setTimeout(() => frameRef.current?.contentDocument?.documentElement?.classList.remove("hm-pend"), 1500);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(failsafe);
    };
  }, [docParts, frameRef]);

  return (
    <>
      {(notice === "offer" || notice === "plain" || notice === "held" || notice === "heldFailed") && (
        <div className="notice" ref={noticeRef}>
          {notice === "heldFailed" ? t("reading.trust.failedCheck") : t("reading.body.blocked")}{" "}
          <button className="link" onClick={() => setAllow(true)}>{t("reading.body.loadContent")}</button>
          {" · "}
          {notice === "offer" && (
            <>
              <button className="link" data-trust="add" title={t("reading.trust.addTitle", { email: sender ?? m.fromEmail })} onClick={() => void addSender()}>{t("reading.trust.add")}</button>
              {" · "}
            </>
          )}
          {(notice === "held" || notice === "heldFailed") && (
            <>
              <button className="link" data-trust="stop" title={t("reading.trust.stopTitle", { email: sender ?? m.fromEmail })} onClick={() => void removeSender(true)}>{t("reading.trust.stop")}</button>
              {notice === "held" && " · "}
            </>
          )}
          {/* (a mail whose sender check failed is no place to offer "always load": the notice is the warning, and it must fit in 3 lines in a pane of 490 px with a wide font) */}
          {notice !== "heldFailed" && (
            <button className="link" onClick={() => setDialog({ type: "settings", tab: "mb:all", focus: "loadRemote" })}>
              {t("reading.body.alwaysLoad")}
            </button>
          )}
        </div>
      )}
      {/* no script can run (CSP script-src none; on Chromium the sandbox forbids scripts too); allow-same-origin only lets us read height / hook links */}
      <PictureBar progress={picProgress} />
      <iframe
        ref={frameRef}
        className="msg-frame"
        // a dark mail sits on the dark surface even before its document has painted: the frame never shows the (light) pane through it for a frame (D-052)
        style={dark ? { background: `rgb(${DARK_CANVAS.join(",")})` } : undefined}
        sandbox={frameSandbox(navigator.userAgent)}
        scrolling="no"
        onLoad={onLoad}
        title={m.subject ? t("reading.body.frameTitleSubject", { subject: m.subject }) : t("reading.body.frameTitle")}
      />
    </>
  );
}

const AUTO_IMPORTED = new Set<string>();
// "Translate to ...": every language of the app (registry order), then the ones the model can write but the app is not translated into.
// The English name goes into the AI prompt; the key is the name shown in the menu (a language added to the registry fails tsc until it has one).
const LANG_NAME: Record<Lang, Key> = {
  en: "reading.lang.english",
  vi: "reading.lang.vietnamese",
  fr: "reading.lang.french",
  "zh-Hans": "reading.lang.chineseSimplified",
  es: "reading.lang.spanish",
  ja: "reading.lang.japanese",
  de: "reading.lang.german",
  ru: "reading.lang.russian",
};
export const TRANSLATE_TO: { en: string; key: Key }[] = [
  ...LANGS.map((l) => ({ en: l.englishName, key: LANG_NAME[l.code] })),
  { en: "Korean", key: "reading.lang.korean" },
];

/** An AI call under way, where it appears: ring, what is going on, the time and Cancel; a second line says where it is (Part 2 of 5). */
export function AiRunning({ title, text, detail, startedAt, onCancel }: { title: React.ReactNode; text: string; detail?: string; startedAt: number; onCancel: () => void }) {
  const t = useT();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [startedAt]);
  return (
    <div className="summary tr-box" role="status">
      {title}
      <div className="tr-row">
        <span className="tr-main">
          <span className="busy-ring spin" aria-hidden />
          <span className="busy-dots" aria-hidden>···</span>
          <span className="tr-text">{text}</span>
        </span>
        <span className="tr-side">
          <span className="muted small tr-time" aria-hidden>{elapsedLabel(now - startedAt)}</span>
          <button className="link small" onClick={onCancel}>{t("common.cancel")}</button>
        </span>
      </div>
      {detail && <div className="muted small tr-hint">{detail}</div>}
      {slowHint(startedAt, now) && <div className="muted small tr-hint">{t("reading.translate.slow")}</div>}
    </div>
  );
}

/** The translation of a message, where it appears: progress while it runs (it goes on when the person reads other mail), the error, the text. */
function TranslateBox({ job }: { job: TranslateJob }) {
  const t = useT();
  const head = <b><Sparkles size={13} /> {t("reading.msg.translation")}</b>;
  const total = job.parts.length;
  if (job.status === "running")
    return (
      <AiRunning
        title={head}
        text={t("reading.msg.translating", { lang: t(job.langKey as Key) })}
        detail={total > 1 ? t("reading.translate.part", { n: job.translated.length + 1, total }) : undefined}
        startedAt={job.startedAt}
        onCancel={() => cancelTranslation(job.key)}
      />
    );
  if (job.status === "failed")
    return (
      <div className="summary tr-box error" role="alert">
        {head}
        <div className="tr-row">
          <AlertTriangle size={14} aria-hidden />
          <span className="tr-text">{t("reading.translate.failed", { error: jobErrorText(job) })}</span>
        </div>
        {total > 1 && job.translated.length > 0 && (
          <div className="muted small tr-hint">{t("reading.translate.resume", { done: job.translated.length, total, next: job.translated.length + 1 })}</div>
        )}
        <div className="tr-actions">
          <button className="link small" onClick={() => startTranslation(job)}>{t("common.retry")}</button>
          {/* the way to the field that is wrong (the key, the address, the model), as the toast of the other AI features has it */}
          <button className="link small" onClick={() => void openAiSettings(classifyAiError(job.errorSource ?? job.error ?? "")?.focus)}>{t("reading.aiProblem.openSettings")}</button>
          <button className="link small" onClick={() => dismissTranslation(job.key)}>{t("reading.msg.dismiss")}</button>
        </div>
      </div>
    );
  return (
    <div className="summary">
      {head}
      <div className="pre">{job.result}</div>
      {job.truncated && <div className="muted small tr-hint">{t("reading.translate.truncated", { n: fmtNumber(MAX_CHARS) })}</div>}
      <button className="link small" onClick={() => dismissTranslation(job.key)}>{t("reading.msg.dismiss")}</button>
    </div>
  );
}

/** "Translate to ...": a confidential or still locked message is not sent to the AI Assistant. */
export async function translateMessage(m: MessageFull, lang: { en: string; key: Key }) {
  const { showToast } = useStore.getState();
  if (needsCard(m)) return showToast(t("reading.ai.unlockThis"), undefined, "info");
  if (m.confidential) return showToast(t("reading.ai.noConfidential"), undefined, "info");
  // not set up: say so, with the way to Settings, instead of starting a job that can only fail
  if (!(await aiReady())) {
    showAiNotSetUp("translate");
    return;
  }
  startTranslation({
    messageId: m.id,
    threadId: useStore.getState().selected ?? m.id,
    folder: m.folder,
    accountId: m.accountId,
    subject: m.subject,
    lang: lang.en,
    langKey: lang.key,
    // all of it: a long text is translated in parts (src/translateChunks.ts)
    text: m.text ?? m.html?.replace(/<[^>]+>/g, " ") ?? "",
  });
}

/** Does this message draw a frame (the status "Opening message…" ends when it is visible)? An encrypted message that needs its card, and an invitation with no text, do not. */
export const hasFrame = (m: MessageFull): boolean => !needsCard(m) && !(m.invite && !m.html?.trim() && !m.text?.trim());

/**
 * A click that ends a text selection in the header (a drag over the sender or the recipients) is not a click on the message (W13.3, REQ-13.3.3). A double-click is two clicks that cancel
 * each other (as before), a triple-click is not counted at all, so neither changes the message while they select a word or a line.
 */
const headClickIsSelection = (e: React.MouseEvent<HTMLElement>): boolean => {
  if (e.detail >= 3) return true;
  if (e.detail === 2) return false;
  const head = e.currentTarget;
  const sel = window.getSelection();
  return !!sel && !sel.isCollapsed && sel.toString().trim().length > 0 && (head.contains(sel.anchorNode) || head.contains(sel.focusNode));
};

/** Focuses the first element that matches `selector` as soon as it exists (a few frames: the state it depends on is being rendered). */
function focusSoon(selector: string): void {
  let n = 0;
  const go = () => {
    const el = document.querySelector<HTMLElement>(selector);
    if (el) el.focus();
    else if (n++ < 20) requestAnimationFrame(go);
  };
  requestAnimationFrame(go);
}

type AutoKind = "wrote" | "service" | "list" | "global";

/** Why this message's pictures are shown without a click, or null (nothing to explain: no picture in it, or they are hidden). The same rule as the notice above the message. */
function useAutoKind(m: MessageFull): AutoKind | null {
  const prefs = useStore((s) => s.prefs);
  const trusted = useTrusted((s) => s.emails);
  const off = useTrusted((s) => s.noAuto);
  const autoOn = useTrusted((s) => s.autoOn);
  useEffect(() => ensureTrustedLoaded(), []);
  if (!hasFrame(m)) return null;
  const sender = normSender(m.fromEmail);
  const global = eff(prefs, m.accountId, "loadRemote");
  if (global) return /(?:src|background)\s*=\s*["']?(?:https?:)?\/\/|url\(\s*["']?(?:https?:)?\/\//i.test(m.html ?? "") ? "global" : null; // (cheap look: no second cleaning of every message)
  const st = noticeState({ global, trusted: !!sender && trusted.has(sender), autoReason: m.autoReason, noAuto: !!sender && off.has(sender), autoOn, folder: m.folder, encrypted: !!m.security?.encrypted, auth: m.auth, allow: false }, true, false);
  const kind: AutoKind | null = st === "autoWrote" ? "wrote" : st === "autoService" ? "service" : st === "auto" ? "list" : null;
  return kind && cleanOf(m, false).blocked > 0 ? kind : null;
}

/**
 * The quiet explanation of pictures that show by themselves (1.0.10): a small info button in the message's header row; its tooltip says why in one sentence; it opens a small popover with the
 * whole reason, what the sender can see, and the one action that fits (stop for this sender, remove from the list, open Settings). Replaces the notice bar above the message.
 */
function AutoPicturesInfo({ m }: { m: MessageFull }) {
  const t = useT();
  const kind = useAutoKind(m);
  const showToast = useStore((s) => s.showToast);
  const setDialog = useStore((s) => s.setDialog);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  useOutside([btn, pop], () => setOpen(false), open);
  useEffect(() => {
    if (open) pop.current?.querySelector<HTMLElement>("button")?.focus();
  }, [open]);
  useEffect(() => {
    if (!kind) setOpen(false);
  }, [kind]);
  if (!kind) return null;
  const email = normSender(m.fromEmail) ?? m.fromEmail;
  const domain = email.split("@").pop() ?? "";
  const tip = kind === "wrote" ? t("reading.autoinfo.tip.wrote") : kind === "service" ? t("reading.autoinfo.tip.service", { domain }) : kind === "list" ? t("reading.autoinfo.tip.list") : t("reading.autoinfo.tip.global");
  const more = kind === "wrote" ? t("reading.autoinfo.more.wrote") : kind === "service" ? t("reading.autoinfo.more.service") : "";
  const fail = (e: unknown) => showToast(() => t("reading.trust.saveFailed", { error: friendlyError(e) }), undefined, "error");
  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) btn.current?.focus();
  };
  const toggle = () => {
    if (open) return close(false);
    const r = btn.current?.getBoundingClientRect();
    const w = Math.min(340, window.innerWidth - 16);
    if (r) setAt({ top: r.bottom + 6, left: Math.max(8, Math.min(r.right - w, window.innerWidth - w - 8)) });
    setOpen(true);
  };
  const act = async () => {
    close(false);
    try {
      if (kind === "global") return setDialog({ type: "settings", tab: "mb:all", focus: "loadRemote" });
      if (kind === "list") {
        await removeTrusted(m.fromEmail);
        if (m.autoReason && useTrusted.getState().autoOn) await addNoAuto(m.fromEmail); // (the rule would show it again: Stop must stop)
      } else {
        const r = await addNoAuto(m.fromEmail);
        if (r === "full") return showToast(() => t("reading.trust.full", { max: 1000 }), undefined, "error");
      }
      focusSoon(".rp-msg.open .notice [data-trust=add]");
      const undo = async () => {
        try {
          if (kind === "list") await addTrusted(m.fromEmail);
          else await removeNoAuto(m.fromEmail);
          focusSoon(".rp-msg.open .autoinfo-btn");
        } catch (e) {
          fail(e);
        }
      };
      showToast(() => t("reading.trust.removed", { email }), () => void undo(), "info");
    } catch (e) {
      fail(e);
    }
  };
  const label = kind === "global" ? t("reading.autoinfo.openSettings") : kind === "list" ? t("reading.autoinfo.removeList") : t("reading.trust.stop");
  return (
    <>
      <button ref={btn} className="icon-btn autoinfo-btn" title={tip} aria-label={tip} aria-haspopup="dialog" aria-expanded={open} data-kind={kind} onClick={toggle}>
        <Info size={16} />
      </button>
      {open &&
        createPortal(
          <div
            ref={pop}
            className="popover autoinfo-pop"
            role="dialog"
            aria-label={t("reading.autoinfo.label")}
            style={{ position: "fixed", top: at.top, left: at.left }}
            onKeyDown={(e) => {
              if (e.key !== "Escape") return;
              e.preventDefault();
              e.stopPropagation();
              close(true);
            }}
          >
            <p>{more ? `${tip} ${more}` : tip}</p>
            <p className="muted small">{t("reading.autoinfo.privacy")}</p>
            <button className="btn small" onClick={() => void act()}>{label}</button>
          </div>,
          document.body,
        )}
    </>
  );
}

export function MessageCard({ m, open, onToggle, onGoAtt }: { m: MessageFull; open: boolean; onToggle: () => void; onGoAtt?: (id: string) => void }) {
  const t = useT();
  const { showToast, setDialog, prefs } = useStore();
  const frameRef = useRef<HTMLIFrameElement>(null);
  const cv = useCanvas();
  const canvasLabel = t("reading.canvas.label");
  // the translation is a job in the store (it keeps running when this pane shows other mail)
  const job = useStore((s) => jobFor(s.translations, m.id));
  const [lightbox, setLightbox] = useState<{ items: { src: string; name: string }[]; index: number } | null>(null);
  const who = m.fromName || m.fromEmail;
  const conf = !!m.confidential;
  const noCopy = (e: React.SyntheticEvent) => conf && e.preventDefault();

  // received public keys: imported without asking when the mailbox is set to do that (once per message)
  const keyAtt = open ? m.attachments.find(isKeyAttachment) : undefined;
  const importMode = eff(prefs, m.accountId, "pgpImportFromMail");
  useEffect(() => {
    if (!keyAtt || importMode !== "auto" || AUTO_IMPORTED.has(m.id)) return;
    AUTO_IMPORTED.add(m.id);
    void importKeyFromMessage(m, keyAtt.index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m.id, keyAtt?.index, importMode]);

  // Unsubscribe always ends in one visible outcome (D-065, DEC-021): the link shows it is working at once (a ring, aria-busy, no second start) and
  // the work ends in a toast: "Unsubscribed" (the one-click POST was accepted), "the sender's page is open" (the browser was asked), "send this
  // message" (a compose was opened), or the error. The POST gives up by itself (5 s / 10 s in the backend); the page does not wait longer than 15 s.
  const [unsubBusy, setUnsubBusy] = useState(false);
  const unsubRunning = useRef(false);
  const unsub = async () => {
    if (unsubRunning.current) return;
    unsubRunning.current = true;
    setUnsubBusy(true);
    const shift = shiftNow(); // (read now: the server is asked first)
    let over = false;
    const end = () => {
      if (over) return false;
      over = true;
      clearTimeout(safety);
      unsubRunning.current = false;
      setUnsubBusy(false);
      return true;
    };
    const failed = (error: string) => showToast(() => t("reading.msg.unsubscribeFailed", { error }), undefined, "error");
    const safety = setTimeout(() => end() && failed(t("errors.timeout")), 15000);
    try {
      const r = await api.unsubscribe(m.id);
      if (over) return; // (the safety end has told already)
      if (r.kind === "done") {
        end();
        showToast(t("reading.msg.unsubscribed"), undefined, "success");
      } else if (r.kind === "open") {
        const opened = await openUpdateLink(r.target, false, (error) => void api.unsubscribeOpened(r.target, error).catch(() => undefined));
        // (a browser that could not be started has said so, with the copied link)
        if (end() && opened) showToast(() => t("reading.msg.unsubscribeOpened"), undefined, "info", undefined, 9000);
      } else {
        const mt = unsubscribeMailto(r.target); // the subject often holds the sender's token for this reader (RFC 2369)
        const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        void startCompose({ accountId: m.accountId, to: [mt.to], subject: mt.subject, ...(mt.body ? { bodyHtml: `<p>${esc(mt.body).replace(/\r?\n/g, "<br>")}</p>` } : {}) }, { shift });
        if (end()) showToast(() => t("reading.msg.unsubscribeMailto"), undefined, "info", undefined, 9000);
      }
    } catch (e) {
      if (end()) failed(friendlyError(e));
    }
  };

  /** Every attachment into one folder (pictures included); a failed file does not stop the others. */
  const saveAll = async (ask = false) => {
    if (conf) return showToast(t("reading.strip.confSave"), undefined, "info");
    // (W13.14 A5) several files into a folder the person did not have to choose: the download of the message and the disk take a while; "Loading…" says so until the result toast replaces it
    const working = m.attachments.length >= 2 && !(ask || prefs.askWhereToSave) ? pendingToast("save-all", () => t("common.loading"), 300) : null;
    try {
      const r = await api.attachmentSaveAll(m.id, ask || prefs.askWhereToSave);
      working?.end();
      if (!r) return;
      const folder = folderNameOf(r.dir) || r.dir;
      if (r.failed.length === 0) showToast(() => t("reading.strip.savedMany", { n: r.saved.length, folder }), undefined, "success", r.saved[0] ? [{ label: () => t("reading.att.showInFolder"), run: () => void revealSaved(r.saved[0]) }] : undefined);
      else showToast(() => t("reading.strip.savedPartial", { n: r.saved.length, total: m.attachments.length, name: r.failed[0].name, error: friendlyError(r.failed[0].error) }), undefined, "error", [{ label: () => t("common.retry"), run: () => void saveAll(ask) }]);
    } catch (e) {
      working?.end();
      showToast(() => t("reading.strip.saveAllFailed", { error: friendlyError(e) }), undefined, "error", [{ label: () => t("common.retry"), run: () => void saveAll(ask) }]);
    }
  };

  const translate = (lang: { en: string; key: Key }) => translateMessage(m, lang);

  const replyDefaultAll = eff(prefs, m.accountId, "replyDefault") === "replyAll";
  // the press shows on the button while the answer opens (W13.13): a ring in place of the icon, aria-busy, the progress cursor
  const reBusy = useAnswerBusy(answerKey("reply", m.id));
  const raBusy = useAnswerBusy(answerKey("replyAll", m.id));
  const fwBusy = useAnswerBusy(answerKey("forward", m.id));
  const printing = usePrinting((s) => s.on);
  const ring = <span className="spin" aria-hidden />;
  const attN = attCount(m);
  return (
    <div className={`rp-msg ${open ? "open" : ""}`}>
      <div className="rp-msg-head" onClick={(e) => { if (!headClickIsSelection(e)) onToggle(); }}>
        <Avatar name={who} size={40} />
        <div className="rp-meta">
          <div className="rp-from ellipsis" data-email={m.fromEmail}>
            <b>{who}</b>
            <span className="muted"> &lt;{m.fromEmail}&gt;</span>
          </div>
          {(m.importance === "high" || m.importance === "low") && <ImportanceMark level={m.importance} size={13} label />}
          <div className={`muted small ellipsis${open ? " rp-to" : ""}`}>{open ? (m.cc ? t("reading.msg.toCc", { to: m.to, cc: m.cc }) : t("reading.msg.to", { to: m.to })) : needsCard(m) ? t("reading.msg.encrypted") : conf ? t("reading.msg.confidential") : (m.text ?? "").replace(/\s+/g, " ").slice(0, 140)}</div>
        </div>
        {open && (
          <div className="rp-msg-actions" onClick={(e) => e.stopPropagation()}>
            <AutoPicturesInfo m={m} />
            <button className="icon-btn" data-intent="editor" title={t("reading.msg.reply")} aria-label={t("reading.msg.reply")} aria-busy={reBusy || undefined} onClick={() => replyTo(m, false)}>{reBusy ? ring : <Reply size={16} />}</button>
            <button className="icon-btn" data-intent="editor" title={t("reading.msg.replyAll")} aria-label={t("reading.msg.replyAll")} aria-busy={raBusy || undefined} onClick={() => replyTo(m, true)}>{raBusy ? ring : <ReplyAll size={16} />}</button>
            <button className="icon-btn" data-intent="editor" title={conf ? t("reading.msg.forwardBlocked") : t("reading.msg.forward")} aria-label={t("reading.msg.forward")} aria-busy={fwBusy || undefined} disabled={conf} onClick={() => forward(m)}>{fwBusy ? ring : <Forward size={16} />}</button>
            <button className="icon-btn" title={canvasLabel} aria-label={canvasLabel} aria-pressed={cv.dark} onClick={cv.toggle}>
              {cv.dark ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            <Dropdown
              className="icon-btn"
              caret={false}
              align="right"
              title={t("reading.msg.moreActions")}
              items={[
                { label: t("reading.msg.showOriginal"), disabled: conf, onClick: () => setDialog({ type: "original", messageId: m.id }) },
                // macOS: WKWebView cannot print the frame itself, the backend prints a document made from it (printNative.ts, W5.3)
                { label: t("reading.msg.print"), disabled: conf || printing, onClick: () => void (osNow() === "macos" ? printFrameNative(frameRef.current, (text) => useStore.getState().showToast(() => text, undefined, "error")) : printFrame(frameRef.current)) },
                {
                  label: t("reading.msg.createEvent"),
                  onClick: () => setDialog({ type: "event", init: { summary: m.subject.replace(/^((re|fwd?):\s*)+/i, ""), description: conf ? "" : (m.text ?? "").trim().slice(0, 1500) } }),
                },
                { label: t("reading.msg.copySender"), onClick: () => void copyToClipboard(m.fromEmail).then((ok) => (ok ? showToast(t("reading.msg.copied")) : showToast(() => t("mail.ctx.copyFailed"), undefined, "error"))) },
                { label: t("mail.ctx.createRule"), onClick: () => openRuleFor(m) },
                { divider: true },
                ...TRANSLATE_TO.map((l) => ({ label: t("reading.msg.translateTo", { lang: t(l.key) }), onClick: () => translate(l), disabled: needsCard(m) || conf, title: needsCard(m) ? t("reading.ai.unlockThis") : conf ? t("reading.ai.noConfidential") : undefined })),
                ...(m.canUnsubscribe ? [{ divider: true }, { label: t("reading.msg.unsubscribe"), disabled: unsubBusy, onClick: () => void unsub() }] : []),
                ...(m.attachments.length ? [{ divider: true }, { label: t("reading.msg.saveAllAtt"), disabled: conf, onClick: () => void saveAll(false) }] : []),
              ]}
            >
              <MoreHorizontal size={16} />
            </Dropdown>
          </div>
        )}
        {onGoAtt && attN > 0 && <AttMarker n={attN} onGo={() => onGoAtt(m.id)} />}
        <div className="muted small rp-date">{fmtFull(m.date)}</div>
      </div>
      {open && (
        <div className={`rp-msg-body ${conf ? "confidential" : ""}`} onCopy={noCopy} onCut={noCopy} onContextMenu={noCopy} onDragStart={noCopy}>
          {conf && (
            <div className="notice conf-banner" role="note">
              <ShieldAlert size={14} aria-hidden /> {t(confNoteKey(osNow()))}
            </div>
          )}
          <SecBadges m={m} />
          {m.invite && <InviteCard m={m} />}
          {m.canUnsubscribe && (
            <div className="notice">
              {tx("reading.msg.newsletter", { link: <button className="link unsub-link" aria-busy={unsubBusy || undefined} onClick={() => void unsub()}>{t("reading.msg.unsubscribe")}{unsubBusy && <><span className="busy-ring spin" aria-hidden /><span className="busy-dots" aria-hidden>···</span></>}</button> })}
            </div>
          )}
          {job && <TranslateBox job={job} />}
          {!hasFrame(m) ? (needsCard(m) ? <EncCard m={m} /> : null) : <AfterPaint wait={isHeavy(m) && !isCleaned(m, remoteAllowedFor(m))}><MessageBody m={m} frameRef={frameRef} dark={cv.dark} onPictures={(items, index) => setLightbox({ items, index })} /></AfterPaint>}
          <AttachmentStrip m={m} />
          {lightbox && (
            <Lightbox
              items={lightbox.items.map((p, i): LbItem => ({ key: `${i}:${p.name}`, name: p.name, load: () => Promise.resolve(p.src) }))}
              index={lightbox.index}
              confidential={conf}
              onClose={() => setLightbox(null)}
              onIndex={(i) => setLightbox((l) => (l ? { ...l, index: i } : l))}
            />
          )}
          <div className="rp-reply-row">
            <button className="btn" data-intent="editor" aria-busy={(replyDefaultAll ? raBusy : reBusy) || undefined} onClick={() => replyTo(m, replyDefaultAll)}>
              {(replyDefaultAll ? raBusy : reBusy) ? ring : replyDefaultAll ? <ReplyAll size={14} /> : <Reply size={14} />} {replyDefaultAll ? t("reading.msg.replyAll") : t("reading.msg.reply")}
            </button>
            <button className="btn" data-intent="editor" aria-busy={(replyDefaultAll ? reBusy : raBusy) || undefined} onClick={() => replyTo(m, !replyDefaultAll)}>
              {(replyDefaultAll ? reBusy : raBusy) ? ring : replyDefaultAll ? <Reply size={14} /> : <ReplyAll size={14} />} {replyDefaultAll ? t("reading.msg.reply") : t("reading.msg.replyAll")}
            </button>
            <button className="btn" data-intent="editor" aria-busy={fwBusy || undefined} disabled={conf} title={conf ? t("reading.msg.forwardBlocked") : undefined} onClick={() => forward(m)}>
              {fwBusy ? ring : <Forward size={14} />} {t("reading.msg.forward")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Keeps the reading position through a window resize (used by the reading pane and by the reader window): see the comment in the effect.
 */
export function useKeepReadingPosition() {
  // Keep the reading position through a window resize: the browser shifts scrollTop when the pane changes size and the
  // frame is re-measured (new zoom / height), so remember the position from before the resize and restore it by
  // proportion (scrollTop / scrollHeight) once the layout has settled. Only resizes: selecting a mail still starts at 0.
  useEffect(() => {
    const pane = () => document.querySelector<HTMLElement>(".rp-body");
    let saved = { top: 0, left: 0, h: 0 };
    let lastH = 0; // scrollHeight as of the last time the pane was at rest
    let resizing = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const settle = () => {
      resizing = false;
      const p = pane();
      if (!p) return;
      const h = p.scrollHeight;
      p.scrollTop = saved.h && saved.h !== h ? Math.round((saved.top * h) / saved.h) : saved.top;
      p.scrollLeft = saved.left;
      lastH = p.scrollHeight;
    };
    const onScroll = (e: Event) => {
      if (!resizing && e.target instanceof HTMLElement && e.target.classList.contains("rp-body")) lastH = e.target.scrollHeight;
    };
    const onResize = () => {
      if (!resizing) {
        // .rp-body has overflow-anchor: none, so the browser has not moved the position yet: remember where the user was
        const p = pane();
        if (p) saved = { top: p.scrollTop, left: p.scrollLeft, h: lastH || p.scrollHeight };
      }
      resizing = true;
      clearTimeout(timer);
      timer = setTimeout(settle, 500);
    };
    const onMeasured = () => {
      // a frame re-measured (new height / zoom) while resizing: wait for the layout to stop changing
      if (!resizing) {
        const p = pane();
        if (p) lastH = p.scrollHeight;
        return;
      }
      clearTimeout(timer);
      timer = setTimeout(settle, 400);
    };
    document.addEventListener("scroll", onScroll, true);
    document.addEventListener("rp-measured", onMeasured);
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("scroll", onScroll, true);
      document.removeEventListener("rp-measured", onMeasured);
      window.removeEventListener("resize", onResize);
    };
  }, []);
}

export function ReadingPane() {
  const t = useT();
  const { selected, messages, threads, folders, folder, act, showToast, prefs, aiConfigured, confirm, checked, openingDraft } = useStore();
  // a draft is being opened in Compose (it can take seconds): the status of REQ-13.7.1, shown only when the open is not over after 150 ms
  const draftBusy = useDelayedFlag(!!openingDraft);
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const [summary, setSummary] = useState<string | null>(null);
  const [summaryCut, setSummaryCut] = useState(false); // the conversation was longer than what was sent: the card says so
  const [summaryNoConf, setSummaryNoConf] = useState(false); // confidential messages of the conversation were left out of the summary: the card says so (W8.3)
  const avail = aiAvailability(messages);
  const ai = useAiSlot("summarize");
  const summ = threads.find((th) => th.threadId === selected);
  const bodyRef = useRef<HTMLDivElement>(null);
  // while confidential mail is on screen the window is hidden from screen capture and recording
  useContentProtection(!!selected && messages.some((m) => m.confidential));

  // a newly selected mail starts at the top - once, here, and nowhere else (nothing re-scrolls while it loads)
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [selected]);

  useKeepReadingPosition();
  const goAtt = useAttGo(messages, setOpenIds);
  // (W13.6) "Opening message…" over the body area from the selection until the frame of the open message is visible
  const openError = useStore((s) => s.openError);
  const opening = useOpeningPending(selected && summ ? selected : null, messages, hasFrame) && openError !== selected;
  const printing = usePrinting((s) => s.on);
  // macOS File > Print… (W5.11): on while the message it would print is open, shows its text (not an encrypted card) and is not Confidential, and no dialog is in front
  const lastOpen = [...messages].reverse().find((m) => openIds.has(m.id));
  const dialogOpen = useStore((s) => !!s.dialog);
  useMacPrint(!!selected && !!summ && !!lastOpen && hasFrame(lastOpen) && !lastOpen.confidential && !dialogOpen, () => void printOpenMessage());

  // another conversation: a summary still being made is dropped (its request too), so it is never shown on the wrong mail
  useEffect(() => ai.cancel, [selected]); // eslint-disable-line react-hooks/exhaustive-deps
  // and the "Try again" of a failed summary is for that conversation: it goes with it
  useEffect(() => () => leaveAiContext("summarize"), [selected]);

  useEffect(() => {
    setSummary(null);
    setSummaryCut(false);
    setSummaryNoConf(false);
    setOpenIds(new Set(messages.length ? [messages[messages.length - 1].id] : []));
  }, [selected, messages.length]);

  if (draftBusy) {
    return (
      <section className="reading-pane empty" aria-label={t("reading.pane.label")}>
        <div className="reader-state" role="status" aria-busy="true">
          <span className="busy-ring spin" aria-hidden />
          <span className="busy-dots" aria-hidden>···</span>
          <p className="muted">{t("compose.draft.opening")}</p>
        </div>
      </section>
    );
  }
  if (!selected || !summ) {
    return (
      <section className="reading-pane empty" aria-label={t("reading.pane.label")}>
        <EmptyState
          icon={<Mail size={44} />}
          title={t("reading.empty.title")}
          text={checked.size > 1 ? t("reading.empty.selected", { n: checked.size }) : t("reading.empty.none")}
        />
      </section>
    );
  }

  const last = messages[messages.length - 1];
  const id = [selected];
  // no Junk folder on the mailbox: the items that move mail there are off, with the reason (src/junk.ts)
  const junkOff = canMoveToJunk(folders, accountsOf(threads, id)) ? {} : { disabled: true, hint: t("mail.junk.none"), title: t("mail.junk.noneTip") };
  const allOpen = messages.length > 0 && openIds.size === messages.length;

  const summarize = async () => {
    // a conversation that is all confidential: the button is greyed with the reason; a stale click still gets the same sentence, never a request, and never "Set up AI" (W8.3)
    if (aiAvailability(messages) === "off-confidential") {
      showToast(t("reading.ai.noConfidential"), undefined, "info");
      return;
    }
    if (!(await aiReady())) {
      showAiNotSetUp("summarize");
      return;
    }
    const readable = messages.filter((m) => !needsCard(m) && !m.confidential);
    if (readable.length === 0) {
      showToast(t("reading.ai.unlockEncrypted"), undefined, "info"); // (only locked messages are left: unlocking one makes it readable)
      return;
    }
    const { body, cut } = summaryBody(readable.map((m) => ({ head: `From: ${m.fromName} <${m.fromEmail}>\nDate: ${fmtFull(m.date)}`, text: m.text ?? "" })));
    clearAiProblem(); // (the toast of an earlier problem goes while this request runs)
    const out = await ai.run(
      // i18n-ok: a prompt for the language model, not text the person reads
      "You summarize email conversations. Reply with 2-5 concise bullet points covering key facts, decisions and requested actions. Use the language of the emails.",
      // the subject of a thread with confidential mail may be that mail's, so it is left out
      `${messages.some((m) => m.confidential) ? "" : `Subject: ${summ.subject}\n\n`}${body}`,
    );
    if (!out) return; // a click while one is under way, or Cancel: nothing to show
    if ("error" in out) showAiProblem(out.error, { feature: "summarize", retry: () => void summarize(), tied: true });
    else (setSummary(out.text), setSummaryCut(cut), setSummaryNoConf(messages.some((m) => m.confidential)));
  };

  const block = async () => {
    if (!last) return;
    const ok = await confirm({
      title: t("reading.head.blockTitle", { email: last.fromEmail }),
      body: t("reading.head.blockBody"),
      confirmLabel: t("reading.head.blockConfirm"),
      danger: true,
    });
    if (ok) void act(id, "block", undefined, () => t("reading.head.blocked", { email: last.fromEmail }));
  };

  return (
    <section className="reading-pane" aria-label={t("reading.pane.label")}>
      <div className="rp-head">
        <h2 data-subject={subjectText(summ.subject)}>{subjectText(summ.subject)}</h2>
        <div className="rp-tools">
          <button className="icon-btn" title={t("reading.head.archiveTip")} aria-label={t("reading.head.archive")} onClick={() => void act(id, "archive", undefined, () => t("reading.head.archived"))}><Archive size={16} /></button>
          <button className="icon-btn" title={t("reading.head.deleteTip")} aria-label={t("reading.head.delete")} onClick={() => void act(id, "trash", undefined, () => t("reading.head.trashed"))}><Trash2 size={16} /></button>
          <Dropdown
            className="icon-btn snooze-btn"
            caret={false}
            title={t("reading.head.snoozeTip")}
            label={t("mail.hover.snooze")}
            items={snoozePresets(prefs.snoozeTimes).map((p) => ({
              label: p.label,
              onClick: () => void act(id, "snooze", String(p.ts), () => t("reading.head.snoozed", { label: p.label })),
            }))}
          >
            <Clock size={16} />
          </Dropdown>
          <button className={`icon-btn ${summ.pinned ? "on" : ""}`} title={t("reading.head.pinTip")} aria-label={t("reading.head.pin")} onClick={() => void act(id, summ.pinned ? "unpin" : "pin")}><Pin size={16} /></button>
          <button className={`icon-btn ${summ.flagged ? "on" : ""}`} title={t("reading.head.flagTip")} aria-label={t("reading.head.flag")} onClick={() => void act(id, summ.flagged ? "unstar" : "star")}><Flag size={16} fill={summ.flagged ? "currentColor" : "none"} /></button>
          <Dropdown
            className="icon-btn"
            caret={false}
            title={t("reading.head.more")}
            items={[
              { label: t("reading.head.markUnread"), icon: <MailX size={14} />, onClick: () => void act(id, "unread", undefined, () => t("reading.head.markedUnread")) },
              { label: t("reading.head.moveJunk"), onClick: () => void act(id, "junk", undefined, () => t("reading.head.movedJunk")), ...junkOff },
              { divider: true },
              { label: t("reading.head.blockSender"), onClick: () => void block(), ...junkOff },
            ]}
          >
            <MoreHorizontal size={16} />
          </Dropdown>
          {readerAllowed(folder, summ.folder) && (
            <button className="icon-btn" title={t("reading.popout.openTip")} aria-label={t("reading.popout.open")} onClick={() => void openReader(summ, folder)}><ExternalLink size={16} /></button>
          )}
          <AttConvButton messages={messages} go={goAtt} />
          {messages.length > 1 && (
            <button
              className="icon-btn"
              title={allOpen ? t("reading.head.collapseAllTip") : t("reading.head.expandAllTip")}
              aria-label={allOpen ? t("reading.head.collapseAll") : t("reading.head.expandAll")}
              onClick={() => setOpenIds(allOpen ? new Set([messages[messages.length - 1].id]) : new Set(messages.map((m) => m.id)))}
            >
              {allOpen ? <ChevronsDownUp size={16} /> : <ChevronsUpDown size={16} />}
            </button>
          )}
          <button
            className="btn small ai-btn"
            onClick={summarize}
            disabled={ai.running || avail === "off-confidential"}
            title={avail === "off-confidential" ? t("reading.ai.noConfidential") : aiConfigured ? t("reading.head.summarizeTip") : t("reading.head.setupAiTip")}
          >
            <Sparkles size={13} /> {ai.running ? t("reading.head.summarizing") : aiConfigured || avail === "off-confidential" ? t("reading.head.summarize") : t("reading.head.setupAi")}
          </button>
        </div>
      </div>
      {ai.running && ai.startedAt !== null && (
        <AiRunning
          title={<b><Sparkles size={13} /> {t("reading.head.summaryTitle")}</b>}
          text={t("reading.head.summarizing")}
          startedAt={ai.startedAt}
          onCancel={ai.cancel}
        />
      )}
      {summary && (
        <div className="summary">
          <b><Sparkles size={13} /> {t("reading.head.summaryTitle")}</b>
          <div className="pre">{summary}</div>
          {summaryCut && <div className="muted small tr-hint">{t("reading.head.summaryCut")}</div>}
          {summaryNoConf && <div className="muted small tr-hint">{t("reading.head.summaryNoConf")}</div>}
        </div>
      )}
      <RpBody key={selected} pending={opening} heavy={isHeavy(last)} printing={printing} bodyRef={bodyRef}>
        {messages.map((m) => (
          <MessageCard
            key={m.id}
            m={m}
            open={openIds.has(m.id)}
            onGoAtt={goAtt}
            onToggle={() =>
              setOpenIds((s) => {
                const n = new Set(s);
                if (n.has(m.id)) n.delete(m.id);
                else n.add(m.id);
                return n;
              })
            }
          />
        ))}
      </RpBody>
    </section>
  );
}
