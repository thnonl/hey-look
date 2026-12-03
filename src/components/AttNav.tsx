import { Paperclip } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef } from "react";
import type { MessageFull } from "../api";
import { attCardCount, attCountText, attOverview, cancelAttJump, jumpToAttachments, shortWho } from "../attNav";
import { fmtFull } from "../util";
import { useT } from "../i18n/react";
import { Dropdown } from "./ui";
import { needsCard } from "./Pgp";

/** The files a message head announces: the cards of its strip (0 while an encrypted message is still locked). */
export const attCount = (m: MessageFull): number => attCardCount(m.attachments, needsCard(m));

/** The number in a message head. A real button: one click brings the Attachments block into view. */
export function AttMarker({ n, onGo }: { n: number; onGo: () => void }) {
  const t = useT();
  const text = t("reading.msg.attGo", { n });
  return (
    <button type="button" className="icon-btn att-go" title={text} aria-label={text} onClick={(e) => { e.stopPropagation(); onGo(); }}>
      <Paperclip size={14} aria-hidden />
      <span className="small">{attCountText(n)}</span>
    </button>
  );
}

/**
 * "Go to the attachments of message <id>": opens the message when it is closed and scrolls its Attachments block into view once it is there.
 * A request for a message that left the conversation is dropped. The jump ends with the conversation (the pane or window going away).
 */
export function useAttGo(messages: MessageFull[], setOpenIds: (f: (s: Set<string>) => Set<string>) => void) {
  const ids = useRef(messages);
  ids.current = messages;
  const first = messages[0]?.id;
  useEffect(() => cancelAttJump, [first, messages.length]);
  return useCallback(
    (id: string) => {
      if (!ids.current.some((m) => m.id === id)) return;
      setOpenIds((s) => (s.has(id) ? s : new Set(s).add(id)));
      jumpToAttachments(id, () => ids.current.some((m) => m.id === id));
    },
    [setOpenIds],
  );
}

/** The conversation's one button: one message with files jumps to it, several open a list (oldest first). Hidden when it cannot help. */
export function AttConvButton({ messages, go }: { messages: MessageFull[]; go: (id: string) => void }) {
  const t = useT();
  const { rows, total } = useMemo(() => attOverview(messages, attCount), [messages]);
  if (messages.length < 2 || rows.length === 0) return null;
  const body = (
    <>
      <Paperclip size={14} aria-hidden />
      <span className="small">{attCountText(total)}</span>
    </>
  );
  if (rows.length === 1) {
    const text = t("reading.msg.attGo", { n: rows[0].n });
    return (
      <button type="button" className="icon-btn att-go" title={text} aria-label={text} onClick={() => go(rows[0].m.id)}>
        {body}
      </button>
    );
  }
  const text = t("reading.head.attList");
  return (
    <Dropdown
      className="icon-btn att-go"
      caret={false}
      align="right"
      title={text}
      items={rows.map(({ m, n }) => ({
        label: t("reading.head.attRow", { who: shortWho(m.fromName || m.fromEmail), date: fmtFull(m.date), count: t("reading.strip.count", { n }) }),
        onClick: () => requestAnimationFrame(() => go(m.id)), // (the menu hands focus back to its button as it closes: the jump comes after that)
      }))}
    >
      {body}
    </Dropdown>
  );
}
