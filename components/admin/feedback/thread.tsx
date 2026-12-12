"use client"

import { ArrowDown, Clock } from "lucide-react"
import type { ReactNode } from "react"

import { Avatar, Skeleton } from "@/components/admin/ui"
import { formatClockTime } from "@/lib/admin/format"
import { cn } from "@/lib/utils"

import { ChatAttachmentMedia } from "./attachment-media"
import { messageParts } from "./helpers"
import type {
  FeedbackMessage,
  FeedbackMessageAuthor,
  MessageGroup,
  TimelineItem,
} from "./types"
import type { ThreadScroll } from "./use-thread-scroll"

/**
 * Messages-style bubbles: the customer on a light grey fill, our replies in
 * action blue, MacWall Assist on a quiet violet tint.
 */
const BUBBLE: Record<FeedbackMessageAuthor, string> = {
  user: "bg-ink-strong/[0.06] text-ink-strong",
  admin: "bg-action text-white",
  assist: "bg-tone-violet/10 text-ink-strong",
}

const LINK: Record<FeedbackMessageAuthor, string> = {
  user: "text-link decoration-link/40 hover:decoration-link focus-visible:outline-action",
  admin:
    "text-white decoration-white/60 hover:decoration-white focus-visible:outline-white",
  assist:
    "text-link decoration-link/40 hover:decoration-link focus-visible:outline-action",
}

/** Message body with URLs and email addresses turned into links. */
function linkify(text: string, author: FeedbackMessageAuthor): ReactNode[] {
  const linkClass = cn(
    "rounded-[2px] underline underline-offset-2 outline-none focus-visible:outline-2 focus-visible:outline-offset-1",
    LINK[author]
  )
  const parts = text.split(/(https?:\/\/\S+|[\w.+-]+@[\w.-]+\.\w+)/gi)
  return parts.map((part, i) => {
    if (!part) return null
    if (/^https?:\/\//i.test(part)) {
      return (
        <a
          key={`${part}-${i}`}
          href={part}
          target="_blank"
          rel="noreferrer noopener"
          className={linkClass}
        >
          {part}
        </a>
      )
    }
    if (part.includes("@") && part.includes(".")) {
      return (
        <a key={`${part}-${i}`} href={`mailto:${part}`} className={linkClass}>
          {part}
        </a>
      )
    }
    return <span key={`${i}`}>{part}</span>
  })
}

/** The transcript: day separators, grouped bubbles, typing, jump-to-latest. */
export function Thread({
  timeline,
  customer,
  visitorTyping,
  scroll,
}: Readonly<{
  timeline: TimelineItem[]
  /** Display name of the customer, for the avatar and group captions. */
  customer: string
  visitorTyping: boolean
  scroll: ThreadScroll
}>) {
  const {
    scrollRef,
    endRef,
    atBottom,
    hasUnseenBelow,
    onThreadScroll,
    scrollThreadToBottom,
  } = scroll

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scrollRef}
        onScroll={onThreadScroll}
        role="log"
        aria-label={`Conversation with ${customer}`}
        className="h-full overflow-y-auto px-3 py-4 sm:px-6"
      >
        <div className="mx-auto flex max-w-[720px] flex-col">
          {timeline.length === 0 && !visitorTyping ? (
            <p className="py-10 text-center text-[13px] text-ink-soft">
              No messages in this conversation yet.
            </p>
          ) : null}

          {timeline.map((item) =>
            item.kind === "separator" ? (
              <div
                key={item.key}
                role="separator"
                className="flex items-center gap-3 py-3 first:pt-0"
              >
                <span aria-hidden className="h-px flex-1 bg-line-soft" />
                <span className="text-[11px] font-semibold text-ink-soft">
                  {item.label}
                </span>
                <span aria-hidden className="h-px flex-1 bg-line-soft" />
              </div>
            ) : item.kind === "system" ? (
              <p
                key={item.key}
                className="mx-auto mt-3 flex max-w-md items-start gap-2 rounded-[10px] bg-paper-alt px-3 py-2 text-[12px] text-ink-soft squircle"
              >
                <Clock aria-hidden className="mt-px size-3.5 shrink-0 text-ink-faint" />
                {item.body}
              </p>
            ) : (
              <Group key={item.key} group={item.group} customer={customer} />
            )
          )}

          {visitorTyping ? <TypingRow customer={customer} /> : null}
          <div ref={endRef} className="h-1" />
        </div>
      </div>

      {!atBottom ? (
        <button
          type="button"
          onClick={() => scrollThreadToBottom()}
          className="absolute bottom-3 left-1/2 z-10 inline-flex h-8 -translate-x-1/2 animate-pop-in items-center gap-1.5 rounded-full border border-line-soft bg-paper/90 pr-3.5 pl-3 text-[12px] font-medium text-ink-strong shadow-[0_4px_16px_-4px_rgb(0_0_0/0.18)] backdrop-blur-md transition-colors duration-150 outline-none hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action motion-reduce:animate-none motion-reduce:transition-none"
        >
          <ArrowDown
            aria-hidden
            className={cn(
              "size-3.5",
              hasUnseenBelow ? "text-tone-blue" : "text-ink-faint"
            )}
          />
          {hasUnseenBelow ? "New messages" : "Jump to latest"}
        </button>
      ) : null}
    </div>
  )
}

function Group({
  group,
  customer,
}: Readonly<{ group: MessageGroup; customer: string }>) {
  const fromCustomer = group.author === "user"
  const last = group.messages.at(-1)!
  const sending = last.id.startsWith("optimistic-")

  return (
    <div
      className={cn(
        "mt-3 flex items-end gap-2",
        fromCustomer ? "flex-row" : "flex-row-reverse"
      )}
    >
      {fromCustomer ? (
        <Avatar name={customer} size="sm" className="mb-5" />
      ) : null}
      <div
        className={cn(
          "flex max-w-[min(520px,86%)] min-w-0 flex-col gap-0.5",
          fromCustomer ? "items-start" : "items-end"
        )}
      >
        {group.messages.map((msg) => (
          <Message key={msg.id} msg={msg} author={group.author} />
        ))}
        <p className="mt-0.5 px-1.5 text-[11px] text-ink-soft">
          {group.author === "admin"
            ? "You"
            : group.author === "assist"
              ? "MacWall Assist"
              : customer}
          {" · "}
          {sending ? "Sending…" : formatClockTime(last.createdAt)}
        </p>
      </div>
    </div>
  )
}

function Message({
  msg,
  author,
}: Readonly<{ msg: FeedbackMessage; author: FeedbackMessageAuthor }>) {
  const { hasImage, hasRealText } = messageParts(msg)
  if (!hasImage && !hasRealText) return null
  const sentAt = new Date(msg.createdAt)

  return (
    <div
      className={cn(
        "flex max-w-full flex-col gap-1",
        author === "user" ? "items-start" : "items-end",
        msg.id.startsWith("optimistic-") && "opacity-70"
      )}
    >
      {hasImage ? (
        <ChatAttachmentMedia
          src={msg.imageUrl!}
          maxWidth={260}
        />
      ) : null}
      {hasRealText ? (
        <div
          title={
            Number.isNaN(sentAt.getTime()) ? undefined : sentAt.toLocaleString()
          }
          className={cn(
            "max-w-full rounded-[18px] px-3.5 py-2 text-[13px] leading-relaxed [overflow-wrap:anywhere] break-words whitespace-pre-wrap",
            BUBBLE[author]
          )}
        >
          {linkify(msg.body, author)}
        </div>
      ) : null}
    </div>
  )
}

function TypingRow({ customer }: Readonly<{ customer: string }>) {
  return (
    <div className="mt-3 flex items-end gap-2">
      <Avatar name={customer} size="sm" />
      <div className="flex h-8 items-center gap-1 rounded-[18px] bg-ink-strong/[0.06] px-3.5">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            aria-hidden
            className="size-1.5 animate-pulse rounded-full bg-ink-faint motion-reduce:animate-none"
            style={{
              animationDelay: `${dot * 180}ms`,
              animationDuration: "1s",
            }}
          />
        ))}
        <span className="sr-only">{customer} is typing</span>
      </div>
    </div>
  )
}

/** First-load placeholder shaped like a short exchange. */
export function ThreadSkeleton() {
  const rows = [
    { mine: false, width: "w-56" },
    { mine: false, width: "w-72" },
    { mine: true, width: "w-64" },
    { mine: false, width: "w-44" },
    { mine: true, width: "w-52" },
  ] as const
  return (
    <div
      role="status"
      aria-label="Loading conversation"
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-line-soft px-4">
        <Skeleton className="size-8 rounded-full" />
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-36" />
          <Skeleton className="h-3 w-52" />
        </div>
      </div>
      <div className="mx-auto w-full max-w-[720px] flex-1 space-y-3 px-3 py-4 sm:px-6">
        {rows.map((row, index) => (
          <div
            key={index}
            className={cn("flex", row.mine ? "justify-end" : "justify-start")}
          >
            <Skeleton className={cn("h-9 max-w-[80%] rounded-[18px]", row.width)} />
          </div>
        ))}
      </div>
    </div>
  )
}
