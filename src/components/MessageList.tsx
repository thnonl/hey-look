import { Archive, BadgeCheck, Calendar, CalendarCheck, CalendarX, Check, CheckCheck, ChevronDown, Clock, ExternalLink, Flag, FolderOpen, ListFilter, Lock, Mail, MailOpen, Paperclip, Pin, SearchX, ShieldAlert, Trash2 } from "lucide-react";
import { copyToClipboard, openExternal } from "../open";
import { ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { fmtNumber } from "../i18n/format";
import { useLang, useT } from "../i18n/react";
import { tx } from "../i18n/rich";
import { t } from "../i18n";
import { accountLabel } from "../accountLabel";
import { FolderInfo, ThreadSummary } from "../api";
import { gmailSearchUrl, webmailQuery, webmailTargets, WebmailTarget } from "../webmail";
import { osNow } from "../platform";
import { accountColor, folderLabelIn, Prefs } from "../prefs";
import { mayPageByItself } from "../pagingPass";
import { anchorFor, selectHow, selectRows, type SelectHow } from "../rowSelect";
import { canPageBack, exhaustedKey, friendlyError, useStore } from "../store";
import { dateGroup, fmtDate, snoozePresets, subjectText } from "../util";
import { inlineHasDraft, openDraftInWindow, openDraftThread } from "../draftOpen";
import { wantsWindow } from "../popout/composeOpen";
import { openReader } from "../popout/openReader";
import { rowWindowTarget } from "../popout/readerLogic";
import { dragIds, mayDragRow } from "../dragDrop";
import { endDrag, startMailDrag } from "../dragWire";
import { ImportanceMark } from "./Importance";
import { AcctName } from "./AcctName";
import { useRowContextMenu } from "./ListContextMenu";
import { openPopout } from "../popout/open";
import { searchKey, SCHEDULED_KEY, type SearchInit } from "../popout/windowKinds";

import { ScheduledList } from "./ScheduledList";
import { ServerSearchSection } from "./ServerSearch";
import { EmptyState, SkeletonRows } from "./overlays";
import { Avatar, Dropdown } from "./ui";
import { downloadLine } from "../backfill";
import { useDelayedFlag } from "../delayedFlag";
import { badgeText, tabCounts, tabLabels } from "../focusCounts";
import { VirtualList, VItem } from "./VirtualList";

/** A drag from a row (W4.7): all the checked conversations when the row is one of them, else the row alone; the drag data is a token (dragDrop.ts). */
function startRowDrag(e: React.DragEvent, rowId: string) {
  const st = useStore.getState();
  const items = dragIds(rowId, st.checked)
    .map((id) => st.threads.find((x) => x.threadId === id))
    .filter((x): x is ThreadSummary => !!x && mayDragRow(st.folder, x.folder))
    .map((x) => ({ threadId: x.threadId, accountId: x.accountId, folder: x.folder }));
  if (!items.length) return e.preventDefault();
  startMailDrag(e, items, st.folder);
}

export interface ThreadRowProps {
  t: ThreadSummary;
  selected?: boolean;
  checked?: boolean;
  prefs: Prefs;
  /** show where the conversation lives (search results) */
  showFolder?: boolean;
  /** colour dot of the account (only when several accounts are shown together) */
  accountColor?: string | null;
  accountLabel?: string;
  hover?: ReactNode;
  onOpen?: () => void;
  /** double-click, or Shift+Enter: the conversation in a window of its own (not on the select circle or the hover buttons) */
  onOpenWindow?: () => void;
  onToggle?: () => void;
  /** Shift / Ctrl (Cmd) + click: several conversations are selected and nothing opens (rowSelect.ts); without it such a click is a plain one */
  onSelect?: (how: SelectHow) => void;
  /** position among the conversations of a list that is only partly in the DOM (1-based) and how many there are */
  posInSet?: number;
  setSize?: number;
  /** a picture of a row (the Appearance preview): nothing to focus or press */
  inPreview?: boolean;
  /** keep the room of the snippet line when there is no snippet (a server search row has none: it is as tall as the rows around it, W6.7) */
  reservePreview?: boolean;
  /** the draft of this row is being opened (REQ-13.7.1): a small ring takes the place of its date and the row is `aria-busy` */
  opening?: boolean;
  /** the row can be dragged onto a folder (W4.7): the drag starts here */
  onDragStart?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
}

/** One conversation in the list. Pure: the real list and the Appearance preview both render it. */
const NO_FOLDERS: FolderInfo[] = [];

export function ThreadRow({ t, selected, checked, prefs, showFolder, accountColor, accountLabel, hover, onOpen, onOpenWindow, onToggle, onSelect, posInSet, setSize, inPreview, opening, reservePreview, onDragStart, onDragEnd }: ThreadRowProps) {
  const tr = useT();
  const folders = useStore((s) => (showFolder ? s.folders : NO_FOLDERS)); // (the folder list names a folder of a search result)
  const who = t.participants.join(", ");
  const dense = prefs.density === "compact";
  const hasSubject = t.subject.trim() !== "" && t.subject !== "(no subject)";
  const dateEl = <span className="date">{opening ? <><span className="busy-ring spin" aria-hidden /><span className="busy-dots" aria-hidden>···</span></> : fmtDate(t.lastDate)}</span>;
  return (
    <div
      role="option"
      aria-selected={!!selected}
      aria-busy={opening || undefined}
      aria-posinset={posInSet}
      aria-setsize={setSize}
      tabIndex={inPreview ? -1 : 0}
      data-thread={t.threadId}
      className={`ml-row ${selected ? "selected" : ""} ${t.unread ? "unread" : ""} ${checked ? "checked" : ""}`}
      draggable={onDragStart && !inPreview ? true : undefined}
      onDragStart={inPreview ? undefined : onDragStart}
      onDragEnd={inPreview ? undefined : onDragEnd}
      onClick={inPreview ? undefined : (e) => {
        const how = onSelect ? selectHow(e, osNow()) : null;
        if (how) onSelect?.(how);
        else onOpen?.();
      }}
      onDoubleClick={(e) => {
        if (onSelect && selectHow(e, osNow())) return; // (two quick selecting clicks are not a double-click)
        if (!inPreview && onOpenWindow && !(e.target as Element).closest(".ml-lead, .hover-actions")) onOpenWindow();
      }}
      onKeyDown={(e) => {
        if (inPreview) return;
        if (e.key === "Enter" && e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey && onOpenWindow) {
          e.preventDefault();
          onOpenWindow();
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen?.();
        }
      }}
    >
      <div
        className="ml-lead"
        onClick={(e) => {
          e.stopPropagation();
          if (e.shiftKey && onSelect) onSelect("add-range"); // (the circles collect: Shift adds the rows in between)
          else onToggle?.();
        }}
        title={tr("mail.row.select")}
      >
        <div className="lead-avatar">
          <Avatar name={t.participants[0] ?? "?"} size={dense ? 26 : 34} />
        </div>
        <div className={`lead-check ${checked ? "on" : ""}`}>{checked && <Check size={12} />}</div>
        {accountColor && <span className="acct-dot under" style={{ background: accountColor }} title={accountLabel} />}
      </div>
      <div className="ml-main">
        <div className="ml-top">
          {t.unread > 0 && <span className="unread-dot" aria-label={tr("mail.row.unread")} />}
          <span className="who ellipsis">{who}</span>
          {!dense && hover}
          {!dense && dateEl}
        </div>
        <div className="ml-mid">
          {/* Compact: row 1 flows, "name · subject"; a message without a subject shows the name alone (no dot) */}
          {dense && hasSubject && <span aria-hidden style={{ color: "var(--muted)", flex: "none", padding: "0 0 0 6px" }}>·</span>}
          <span className="subject ellipsis">{dense && !hasSubject ? "" : subjectText(t.subject)}</span>
          <span className="flags">
            {showFolder && <span className="where">{folderLabelIn(folders, t.folder, t.accountId)}</span>}
            {t.count > 1 && prefs.conversations && <span className="count">{t.count}</span>}
            <ImportanceMark level={t.importance} />
            {t.confidential && <ShieldAlert size={12} aria-label={tr("mail.row.confidential")} />}
            {t.encrypted && <Lock size={12} aria-label={tr("mail.row.encrypted")} />}
            {t.signed && !t.encrypted && <BadgeCheck size={12} aria-label={tr("mail.row.signed")} />}
            {t.invite === "request" && <Calendar size={12} aria-label={tr("mail.row.invite")} />}
            {t.invite === "reply" && <CalendarCheck size={12} aria-label={tr("mail.row.inviteReply")} />}
            {t.invite === "cancel" && <CalendarX size={12} aria-label={tr("mail.row.inviteCancel")} />}
            {t.hasAttach && <Paperclip size={12} aria-label={tr("mail.row.attachment")} />}
            {t.pinned && <Pin size={12} aria-label={tr("mail.row.pinned")} />}
            {t.flagged && <Flag size={12} fill="currentColor" className="flag-on" aria-label={tr("mail.row.flagged")} />}
            {t.snoozedUntil && t.snoozedUntil > Date.now() / 1000 && <Clock size={12} aria-label={tr("mail.row.snoozed")} />}
          </span>
        </div>
        {dense && (
          // Compact (owner): row 1 = name + subject, row 2 = preview (left) + time (right); on hover / focus the strip takes the place of the time, the preview gives way
          <div className="ml-line2">
            {prefs.preview && <div className="preview ellipsis">{t.confidential ? tr("mail.row.confidentialPreview") : t.snippet || (reservePreview ? " " : "")}</div>}
            {hover}
            {dateEl}
          </div>
        )}
        {prefs.preview && !dense && <div className="preview ellipsis">{t.confidential ? tr("mail.row.confidentialPreview") : t.snippet || (reservePreview ? "\u00a0" : "")}</div>}
      </div>
    </div>
  );
}

export function HoverActions({ t }: { t: ThreadSummary }) {
  const tr = useT();
  const { act, prefs, folder } = useStore();
  const ids = [t.threadId];
  const btn = (key: string, title: string, icon: ReactNode, run: () => void) => (
    <button key={key} className="icon-btn" title={title} aria-label={title} onClick={run}>
      {icon}
    </button>
  );
  const map: Record<string, ReactNode> = {
    archive: btn("archive", tr("mail.hover.archive"), <Archive size={14} />, () => void act(ids, "archive", undefined, () => tr("mail.done.archived"))),
    delete: btn("delete", folder === "trash" ? tr("mail.hover.deleteForever") : tr("common.delete"), <Trash2 size={14} />, () =>
      void act(ids, "trash", undefined, () => folder === "trash" ? tr("mail.done.deleted") : tr("mail.done.trashed"))),
    flag: btn("flag", t.flagged ? tr("mail.hover.unflag") : tr("mail.hover.flag"), <Flag size={14} fill={t.flagged ? "currentColor" : "none"} />, () => void act(ids, t.flagged ? "unstar" : "star")),
    pin: btn("pin", t.pinned ? tr("mail.hover.unpin") : tr("mail.hover.pin"), <Pin size={14} fill={t.pinned ? "currentColor" : "none"} />, () => void act(ids, t.pinned ? "unpin" : "pin")),
    read: btn("read", t.unread ? tr("mail.hover.markRead") : tr("mail.hover.markUnread"), t.unread ? <MailOpen size={14} /> : <Mail size={14} />, () => void act(ids, t.unread ? "read" : "unread")),
    snooze: (
      <Dropdown
        key="snooze"
        className="icon-btn"
        caret={false}
        title={tr("mail.hover.snooze")}
        items={snoozePresets(prefs.snoozeTimes).map((p) => ({ label: p.label, onClick: () => void act(ids, "snooze", String(p.ts), () => tr("mail.done.snoozed", { when: p.label })) }))}
      >
        <Clock size={14} />
      </Dropdown>
    ),
  };
  return (
    <div className="hover-actions" onClick={(e) => e.stopPropagation()}>
      {prefs.hoverActions.map((k) => map[k])}
    </div>
  );
}

/** A line of the list: a conversation, or the header of its group. */
type ListItem = VItem & ({ kind: "group"; label: string } | { kind: "row"; t: ThreadSummary; pos: number });

/**
 * Gmail has a documented search link and opens straight on the results. The other webmails have none that we know of, so the
 * search is copied and their home page is opened: the person pastes it into the webmail's own search box.
 */
async function searchInWebmail({ account, webmail }: WebmailTarget, q: string) {
  const st = useStore.getState();
  try {
    if (webmail.id === "gmail") {
      await openExternal(gmailSearchUrl(account.email, q));
      return;
    }
    const copying = copyToClipboard(q); // started inside the click, before anything is awaited
    await openExternal(webmail.home);
    if (await copying) st.showToast(t("mail.webmail.copied", { name: webmail.name }), undefined, "success");
    else st.showToast(() => t("mail.webmail.copyFailed", { name: webmail.name, query: q }), undefined, "error");
  } catch (e) {
    st.showToast(() => t("mail.webmail.openFailed", { name: webmail.name, error: friendlyError(e) }), undefined, "error");
  }
}

/** "Search in <webmail>": one button per mailbox of the search that has a known webmail (the address is shown when there are several). */
function WebmailSearch({ targets, query, openFolder }: { targets: WebmailTarget[]; query: string; openFolder?: string }) {
  const tr = useT();
  const shown = targets.map((t) => ({ t, q: webmailQuery(t.webmail, query, openFolder) })).filter((x) => x.q);
  if (shown.length === 0) return null;
  return (
    <div className="gmail-search">
      {shown.map(({ t, q }) => {
        const hint = t.webmail.id === "gmail" ? tr("mail.webmail.hintGmail", { email: t.account.email }) : tr("mail.webmail.hintCopy", { name: t.webmail.name });
        const name = t.webmail.name;
        return (
          <button key={t.account.id} className="btn" title={hint} aria-label={shown.length > 1 ? tr("mail.webmail.ariaMailbox", { name, email: t.account.email, hint }) : tr("mail.webmail.aria", { name, hint })} onClick={() => void searchInWebmail(t, q)}>
            <span className="gs-main">{tr("mail.webmail.search", { name })}</span>
            {shown.length > 1 && <span className="gs-acct">{t.account.email}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** How far the text of the Focused / Other tabs may shrink (factor of its normal size) when the two tabs alone are wider than the header; see the layout effect in MessageList. */
const TAB_SCALE_MIN = 0.7;

export function MessageList({ hidden = false }: { hidden?: boolean } = {}) {
  const tr = useT();
  const lang = useLang();
  const {
    threads, folder, accountId, selected, openMail, checked, toggleCheck, setChecked, search, searchScope, setSearchScope,
    prefs, focus, setFocus, filter, setFilter, accounts, loading, loadMore, loadingMore, moreFail, exhausted, limited, backfill, firstSync, setDialog, folders, openingDraft,
  } = useStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  // (W13.14 A6 / A7, 1.0.10) a search, a tab or a filter was asked for and the new rows are not here yet while the old ones are: after 200 ms a 2 px bar runs along the top of the
  // list and the old rows are dimmed (no text over the rows, no layout shift); a fast answer shows nothing at all
  const reloading = useDelayedFlag(loading && threads.length > 0, 200, 200);
  const ctxMenu = useRowContextMenu(); // right-click / ContextMenu key on a row (components/ListContextMenu.tsx)
  const searching = search.trim().length > 0;
  const title = searching ? tr("mail.list.searchResults") : folderLabelIn(folders, folder, accountId);
  const scopeNote = searching ? (searchScope === "all" ? tr("mail.list.scopeAll") : searchScope === "account" ? tr("mail.list.scopeAccount") : tr("mail.list.scopeFolder", { folder: folderLabelIn(folders, folder, accountId) })) : "";
  const showTabs = folder === "inbox" && prefs.focused && !searching;
  /** The search as it is now, in a window of its own; the main window keeps its own (W4.6, REQ-4.6.13). */
  const openSearchWindow = () => {
    const init: SearchInit = { search: search.trim(), scope: searchScope, folder, accountId, filter };
    void openPopout("search", searchKey(init), init);
  };
  const multi = checked.size > 0;
  // W13.12: unread conversations of each tab, from the same folder numbers as the side menu (so they change together)
  const tabs = useMemo(() => tabCounts(folders, accountId), [folders, accountId]);
  const filterText = filter === "all" ? tr("mail.filter.button") : tr("mail.filter.active", { name: tr(filter === "unread" ? "mail.filter.unread" : "mail.filter.flagged") });
  // The header must hold whatever the font is (Windows, macOS and Linux fallback fonts are wider than Segoe UI, Russian and German are longer than English). Three steps,
  // each re-run on resize, on a language / text / number change and when a font finishes loading (nothing is measured once):
  //   1. the Filter button gives way: whole text, then its icon only (title and accessible name keep the text), then a line of its own under the tabs;
  //   2. when the two tabs alone are wider than the row, their text shrinks (--tab-scale, down to TAB_SCALE_MIN) until they fit;
  //   3. last resort (CSS: .pivots wraps and never exceeds the row): below the floor the second tab drops to a second line. The tabs never leave the list.
  const titleRef = useRef<HTMLDivElement>(null);
  const [filterMode, setFilterMode] = useState<"full" | "icon" | "wrap">("full");
  useLayoutEffect(() => {
    const row = titleRef.current;
    if (!row || !showTabs) return setFilterMode("full");
    const fit = () => {
      const tabsBox = row.querySelector<HTMLElement>(".pivots");
      const full = row.querySelector<HTMLElement>(".ml-filter-probe.full");
      const icon = row.querySelector<HTMLElement>(".ml-filter-probe.icon");
      if (!tabsBox || !full || !icon || row.clientWidth === 0) return; // not laid out (the list is hidden): the resize that shows it measures
      const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
      const avail = row.clientWidth - 0.5;
      // the width the tabs ask for (their own boxes plus the gaps: the box of .pivots itself is capped at the row)
      const want = () => { const gaps = (parseFloat(getComputedStyle(tabsBox).columnGap) || 0) * Math.max(0, tabsBox.children.length - 1); return [...tabsBox.children].reduce((sum, c) => sum + c.getBoundingClientRect().width, gaps); };
      row.style.removeProperty("--tab-scale");
      const natural = want();
      if (natural > avail) {
        let s = Math.max(TAB_SCALE_MIN, avail / natural);
        for (let i = 0; i < 24; i++) {
          row.style.setProperty("--tab-scale", s.toFixed(3)); // the gaps and the space before the number do not scale, so the first guess is a little too wide: step down
          if (want() <= avail || s <= TAB_SCALE_MIN) break;
          s = Math.max(TAB_SCALE_MIN, s - 0.02);
        }
      }
      const room = row.clientWidth + 0.5 - Math.min(want(), tabsBox.offsetWidth) - gap;
      setFilterMode(full.offsetWidth <= room ? "full" : icon.offsetWidth <= room ? "icon" : "wrap");
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(row);
    row.querySelectorAll(".pivots, .ml-filter-probe").forEach((el) => ro.observe(el));
    const fonts = document.fonts;
    fonts?.addEventListener?.("loadingdone", fit);
    void fonts?.ready?.then(fit);
    return () => { ro.disconnect(); fonts?.removeEventListener?.("loadingdone", fit); row.style.removeProperty("--tab-scale"); };
  }, [showTabs, lang, filterText, tabs.focused, tabs.other]);
  const iconFilter = showTabs && filterMode !== "full";
  const colors = new Map(accounts.map((a) => [a.id, accountColor(a, prefs.accent)]));
  const acct = accountId ? accounts.find((a) => a.id === accountId) : undefined;
  const labels = new Map(accounts.map((a) => [a.id, accountLabel(a).text])); // the display name, else the address
  const mixed = accounts.length > 1 && (!accountId || (searching && searchScope === "all"));
  const firstHere = !!firstSync && (!accountId || accountId === firstSync) && !searching && folder === "inbox";
  const pageable = canPageBack(folder, searching) && threads.length > 0;
  const targets = accountId ? [accountId] : accounts.map((a) => a.id);
  // a mailbox is done when the server has nothing older or the "Max emails to download" cap stopped it; the cap's footer wins
  const reachedEnd = targets.length > 0 && targets.every((id) => exhausted[exhaustedKey(id, folder)] || limited[exhaustedKey(id, folder)]);
  // F-13: the cap is about how much mail of the mailbox was downloaded; under a filter (or in the Unread view) the list is a handful of
  // matches, so the cap's footer would read as "this list is limited to 500" - there the plain end-of-list line is shown instead
  const filtered = filter !== "all" || folder === "unread";
  const capped = reachedEnd && !filtered && targets.some((id) => limited[exhaustedKey(id, folder)]);
  // background download of older Inbox mail (event `backfill-progress`)
  const inboxish = folder === "inbox" || folder === "unread";
  const download = downloadLine(backfill, { inboxish, searching, accountId, accountIds: accounts.map((a) => a.id) });
  const webmails = searching ? webmailTargets(accounts, accountId, searchScope) : [];
  // a search limited to the open folder stays in that folder on Gmail
  const webmailFolder = searchScope === "current" ? folder : undefined;

  // the row (its rowKey) a Shift+click counts from: the last one opened or picked. The keys, the right-click menu and the buttons change what is open or
  // selected without a click here, so it follows both; another list starts without one.
  const anchor = useRef<string | null>(null);
  const selectRow = (rowKey: string, how: SelectHow) => {
    const next = selectRows(how, rowKey, { rows: threads, checked, selected, anchor: anchor.current });
    anchor.current = next.anchor;
    setChecked(next.ids);
  };

  const openThread = (t: ThreadSummary) => {
    anchor.current = t.rowKey;
    if (folder === "drafts") {
      // a draft opens in Compose; the message being written is left first (saved as a draft when it holds something)
      void (async () => {
        // (the draft the pane shows already: the pane is not left, it gets the focus, W2.11)
        // (a draft that opens in a window leaves the message in the pane alone: the windows are independent of it)
        if (!inlineHasDraft(t.threadId) && !wantsWindow({ shift: false }) && !(await useStore.getState().leaveCompose())) return;
        await openDraftThread(t.threadId, false, { shift: false });
      })();
      return;
    }
    void openMail(t.threadId);
  };

  // the flat list of lines (group headers + conversations) the virtual list draws from
  const items = useMemo(() => {
    const out: ListItem[] = [];
    let last = "";
    let pos = 0;
    for (const t of threads) {
      const group = prefs.sortAsc ? "" : t.pinned && folder === "inbox" ? tr("mail.group.pinned") : dateGroup(t.lastDate);
      if (group && group !== last) out.push({ kind: "group", key: `g:${t.rowKey}`, group, label: group });
      last = group;
      out.push({ kind: "row", key: t.rowKey, group, t, pos: ++pos });
    }
    return out;
  }, [threads, folder, prefs.sortAsc, lang]); // the group names follow the language
  const revealKey = useMemo(() => (selected ? threads.find((t) => t.threadId === selected)?.rowKey ?? null : null), [threads, selected]);
  const viewKey = [folder, accountId, search, searchScope, filter, focus, prefs.sortAsc, prefs.conversations, prefs.focused].join("|");
  useEffect(() => { anchor.current = null; }, [viewKey]);
  useEffect(() => { if (checked.size <= 1) anchor.current = anchorFor([...checked][0] ?? selected, threads, anchor.current); }, [checked]);
  useEffect(() => { if (selected) anchor.current = anchorFor(selected, threads, anchor.current); }, [selected]);
  // oldest-first: older mail is added at the top, so that is where the list asks for it and where its status is shown
  // re-created when what loadMore would decide changes, so the list asks again (e.g. after "Loading…" ended with the end still in view)
  // a list that shows part of the downloaded mail (filter, tab, Unread view) asks by itself only once it can be scrolled (see mayPageByItself); until then the footer button is the way
  const partial = filtered || showTabs;
  const nearMore = useCallback(() => {
    if (!pageable) return;
    const el = scrollRef.current;
    if (el && !mayPageByItself({ partial, sortAsc: prefs.sortAsc, scrollTop: el.scrollTop, fits: el.scrollHeight <= el.clientHeight + 1 })) return;
    void loadMore();
  }, [pageable, partial, prefs.sortAsc, loadMore, loadingMore, reachedEnd, capped, folder, accountId]);
  const pagingStatus = loadingMore ? (
    <span className="muted"><span className="spin" aria-hidden /> {tr("common.loading")}</span>
  ) : moreFail ? (
    // the last request for older mail failed: what went wrong, right here, and the way to ask again (the toast said it once; this stays)
    <>
      <span className="muted">{moreFail.account ? tr("errors.toast.withAccount", { account: moreFail.account, error: friendlyError(moreFail.error) }) : friendlyError(moreFail.error)}</span>
      <button className="btn small" onClick={() => void loadMore(true)}>{tr("common.retry")}</button>
    </>
  ) : capped ? (
    <span className="muted">
      {tx(
        "mail.list.limitReached",
        { link: <button className="link" onClick={() => setDialog({ type: "settings", tab: "mb:all", focus: "maxDownload" })}>{tr("mail.list.limitLink")}</button> },
        { max: fmtNumber(prefs.maxDownload) },
      )}
    </span>
  ) : reachedEnd ? (
    <span className="muted">{tr("mail.list.reachedEnd")}</span>
  ) : (
    <button className="btn small" onClick={() => void loadMore(true)}>{tr("mail.list.loadOlder")}</button>
  );

  const renderItem = (it: ListItem) =>
    it.kind === "group" ? (
      <div className="ml-group" role="presentation">{it.label}</div>
    ) : (
      <ThreadRow
        t={it.t}
        prefs={prefs}
        selected={selected === it.t.threadId}
        checked={checked.has(it.t.threadId)}
        opening={openingDraft === it.t.threadId}
        showFolder={searching}
        accountColor={mixed ? colors.get(it.t.accountId) ?? accountColor(null, prefs.accent) : null}
        accountLabel={labels.get(it.t.accountId)}
        hover={<HoverActions t={it.t} />}
        onOpen={() => openThread(it.t)}
        onOpenWindow={rowWindowTarget(folder, it.t.folder) === "draft" ? () => void openDraftInWindow(it.t.threadId) : rowWindowTarget(folder, it.t.folder) === "reader" ? () => void openReader(it.t, folder) : undefined}
        onToggle={() => { anchor.current = it.t.rowKey; toggleCheck(it.t.threadId); }}
        onSelect={(how) => selectRow(it.t.rowKey, how)}
        onDragStart={mayDragRow(folder, it.t.folder) ? (e) => startRowDrag(e, it.t.threadId) : undefined}
        onDragEnd={endDrag}
        posInSet={it.pos}
        setSize={threads.length}
      />
    );

  return (
    <section className="msg-list" aria-label={tr("mail.list.aria")} inert={hidden || undefined} aria-hidden={hidden || undefined}>
      <div className={`ml-head ${multi ? "multi" : ""}`}>
        {/* the mailbox this list shows, above the tabs / the folder title (1.0.8): clear of the tab underline, one line, cut with an ellipsis (the tooltip has the whole name and the address); none in the all-mailboxes view, and none in a search (its summary line is under the title) */}
        {!searching && acct && <div className="ml-acct ellipsis" title={accountLabel(acct).tip ?? accountLabel(acct).text}><AcctName account={acct} className="" /></div>}
        <div className={`ml-title ${showTabs && filterMode === "wrap" ? "wrap" : ""}`} ref={titleRef}>
          {showTabs ? (
            <div className="pivots" role="tablist">
              {(["focused", "other"] as const).map((k) => {
                const name = tr(k === "focused" ? "mail.tabs.focused" : "mail.tabs.other");
                const n = tabs[k];
                const { label, title } = tabLabels(n, name, (p) => tr("mail.tabs.unreadAria", p), (p) => tr("mail.side.unread", p));
                return (
                  <button key={k} role="tab" aria-selected={focus === k} aria-label={label} title={title} className={focus === k ? "active" : ""} onClick={() => void setFocus(k)}>
                    {name}
                    {n > 0 && <span className={`fp-badge ${k === "focused" ? "strong" : ""}`} aria-hidden="true">{badgeText(n)}</span>}
                  </button>
                );
              })}
            </div>
          ) : (
            <h2 className="ellipsis">{title}</h2>
          )}
          <div className={`ml-tools ${iconFilter ? "icon-only" : ""}`}>
            {/* (W4.6) the results of this search, or the Scheduled list, in a window of their own */}
            {(searching || folder === "scheduled") && (
              <button className="icon-btn ml-newwin" title={tr("app.cmd.openInWindow")} aria-label={tr("app.cmd.openInWindow")} onClick={searching ? openSearchWindow : () => void openPopout("scheduled", SCHEDULED_KEY, {})}>
                <ExternalLink size={14} />
              </button>
            )}
            {showTabs && (
              <>
                <span className="link-btn ml-filter-probe full" aria-hidden="true">
                  <span>{filterText}</span>
                  <ChevronDown size={12} className="caret" />
                </span>
                <span className="link-btn ml-filter-probe icon" aria-hidden="true">
                  <ListFilter size={14} />
                  <ChevronDown size={12} className="caret" />
                </span>
              </>
            )}
            <Dropdown
              className="link-btn"
              title={iconFilter ? filterText : undefined}
              items={[
                { label: tr("mail.filter.all"), checked: filter === "all", onClick: () => void setFilter("all") },
                { label: tr("mail.filter.unread"), checked: filter === "unread", onClick: () => void setFilter("unread") },
                { label: tr("mail.filter.flagged"), checked: filter === "flagged", onClick: () => void setFilter("flagged") },
              ]}
            >
              <ListFilter size={14} className="ml-filter-ico" />
              <span className="ml-filter-text">{filterText}</span>
            </Dropdown>
          </div>
        </div>
        {searching ? (
          <div className="ml-sub">
            {tr("mail.list.summary", { query: search.trim(), scope: scopeNote, n: threads.length })}
          </div>
        ) : null}
        {pageable && prefs.sortAsc && !searching && (
          <div className="ml-progress" role="status">{pagingStatus}</div>
        )}
        {download && (
          <div className="ml-progress" role="status">
            <span className="spin" aria-hidden /> {tr("mail.list.downloading", { have: fmtNumber(download.have), target: fmtNumber(download.target) })}
          </div>
        )}
        {multi && (
          <div className="ml-bulk">
            <span>{tr("mail.list.selected", { n: checked.size })}</span>
            <button className="link-btn" onClick={() => setChecked(threads.map((t) => t.threadId))}>{tr("mail.list.selectAll")}</button>
            <button className="link-btn" onClick={() => setChecked([])}>{tr("mail.list.clear")}</button>
          </div>
        )}
      </div>

      <div className={`ml-body${reloading ? " is-reloading" : ""}`} ref={scrollRef} role="listbox" aria-label={title} aria-multiselectable aria-busy={reloading || undefined} {...ctxMenu.handlers}>
        <div className="ml-loadwrap" aria-hidden>
          <div className={`ml-loadbar${reloading ? " on" : ""}`} />
        </div>
        <span className="sr-only" role="status">{reloading ? tr("common.loading") : ""}</span>
        {folder === "scheduled" ? (
          <ScheduledList />
        ) : (loading || firstHere) && threads.length === 0 ? (
          <>
            {firstHere && (
              <div className="ml-firstsync" role="status">
                <span className="spin" aria-hidden /> {tr("mail.list.syncing", { account: labels.get(firstSync!) ?? tr("mail.list.yourAccount") })}
              </div>
            )}
            <SkeletonRows />
          </>
        ) : threads.length === 0 ? (
          searching ? (
            <EmptyState
              icon={<SearchX size={40} />}
              title={tr("mail.empty.noResults")}
              text={searchScope === "all" ? tr("mail.empty.searchedAll") : tr("mail.empty.searchHint")}
              action={
                <>
                  {searchScope !== "all" && <button className="btn" onClick={() => void setSearchScope("all")}>{tr("mail.empty.searchAll")}</button>}
                  <WebmailSearch targets={webmails} query={search} openFolder={webmailFolder} />
                </>
              }
            />
          ) : filter !== "all" ? (
            <EmptyState icon={<FolderOpen size={40} />} title={tr("mail.empty.noMatch")} action={<button className="btn" onClick={() => void setFilter("all")}>{tr("mail.empty.showAll")}</button>} />
          ) : folder === "inbox" || folder === "unread" ? (
            <EmptyState icon={<CheckCheck size={40} />} title={tr("mail.empty.caughtUp")} text={tr("mail.empty.caughtUpText")} />
          ) : (
            <EmptyState icon={<FolderOpen size={40} />} title={tr("mail.empty.folder")} />
          )
        ) : (
          <VirtualList
            scrollRef={scrollRef}
            items={items}
            render={renderItem}
            viewKey={viewKey}
            reveal={revealKey}
            floating={(label) => <div className="ml-group" role="presentation">{label}</div>}
            onNearEnd={prefs.sortAsc ? undefined : nearMore}
            onNearStart={prefs.sortAsc ? nearMore : undefined}
            prefetch={!filtered}
            holdTop={prefs.sortAsc}
            footer={
              searching ? (
                <>
                  <ServerSearchSection />
                  {webmails.some((t) => webmailQuery(t.webmail, search, webmailFolder)) ? (
                    <div className="ml-foot">
                      <WebmailSearch targets={webmails} query={search} openFolder={webmailFolder} />
                    </div>
                  ) : null}
                </>
              ) : pageable && !prefs.sortAsc ? (
                <div className="ml-foot" role="status">{pagingStatus}</div>
              ) : null
            }
          />
        )}
      </div>
      {ctxMenu.menu}
    </section>
  );
}
