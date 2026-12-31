// Selecting several conversations with the mouse: Shift+click, Ctrl+click (Cmd on macOS) and Ctrl+Shift+click on a row of the mail list.
// Pure (no store, no DOM), so scripts/test-row-select.mjs runs it as it is; components/MessageList.tsx keeps the anchor and sets the result.

/** toggle: add / remove one row; range: the rows from the anchor to this one, nothing else; add-range: those rows on top of what is selected */
export type SelectHow = "toggle" | "range" | "add-range";

/** What a click with these modifiers does to the selection; null = a plain click (the conversation opens). On macOS Ctrl+click is the right click. */
export function selectHow(e: { shiftKey: boolean; ctrlKey: boolean; metaKey: boolean; altKey: boolean }, os: string): SelectHow | null {
  if (e.altKey) return null;
  const mod = os === "macos" ? e.metaKey : e.ctrlKey;
  if (e.shiftKey) return mod ? "add-range" : "range";
  return mod ? "toggle" : null;
}

/** A row of the list. With "Group messages into conversations" off, a conversation has a row per message: rows are told apart by `rowKey`, the selection holds conversations. */
export interface SelectRow { rowKey: string; threadId: string }

/** The row to count from once `threadId` is the open or the only selected conversation: the row picked before when it is one of its rows, else its first one. */
export function anchorFor(threadId: string | null, rows: readonly SelectRow[], anchor: string | null): string | null {
  const own = rows.filter((r) => r.threadId === threadId);
  return (own.find((r) => r.rowKey === anchor) ?? own[0])?.rowKey ?? null;
}

/**
 * The selection after such a click on the row `rowKey`, and the anchor (a row too) of the next range. `rows`: the whole list, also the rows that are not drawn.
 * With nothing checked, the open conversation counts as selected (it is what the person sees highlighted). An anchor that left the list is not used.
 */
export function selectRows(
  how: SelectHow,
  rowKey: string,
  now: { rows: readonly SelectRow[]; checked: ReadonlySet<string>; selected: string | null; anchor: string | null },
): { ids: string[]; anchor: string | null } {
  const { rows, checked, selected, anchor } = now;
  const at = (key: string | null) => rows.findIndex((r) => r.rowKey === key);
  const to = at(rowKey);
  if (to < 0) return { ids: [...checked], anchor };
  const open = rows.findIndex((r) => r.threadId === selected);
  const base = checked.size > 0 ? checked : new Set(open >= 0 ? [rows[open].threadId] : []);
  if (how === "toggle") {
    // (Ctrl+click on the open conversation while nothing is checked checks it: there is no mark to take away yet)
    const id = rows[to].threadId;
    const ids = new Set(base);
    if (checked.size > 0 && ids.has(id)) ids.delete(id);
    else ids.add(id);
    return { ids: [...ids], anchor: rowKey };
  }
  const from = at(anchor) >= 0 ? at(anchor) : open >= 0 ? open : to;
  const range = rows.slice(Math.min(from, to), Math.max(from, to) + 1).map((r) => r.threadId);
  return { ids: [...new Set(how === "range" ? range : [...base, ...range])], anchor: rows[from].rowKey };
}
