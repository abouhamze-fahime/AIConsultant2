"use client";

import { MessageCircleMore, Send, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { consultationHref, consultationLabel } from "@/config/site";
import { Intake } from "./intake";
import styles from "./chat-widget.module.css";

type Turn = {
  user?: boolean;
  outOfScope?: boolean;
  text: string;
  contact?: boolean;
  sources?: { url: string; title: string }[];
  booking?: string;
  meeting?: { step: "pick" | "result"; time?: string };
};

export function ChatWidget() {
  const [intake, setIntake] = useState(false);
  const pathname = usePathname();
  const [turns, setTurns] = useState<Turn[]>([]);
  const meeting = turns.at(-1)?.meeting;
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  function scroll() {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }
  useEffect(scroll, [turns, pending, intake]);
  useEffect(() => {
    if (!turns.length) return;
    const timeout = setTimeout(
      () => {
        setTurns([]);
        setIntake(false);
        setDraft("");
      },
      30 * 60 * 1000,
    );
    return () => clearTimeout(timeout);
  }, [turns]);
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selected = new FormData(event.currentTarget).get("meetingTime");
    const message = typeof selected === "string" ? selected.replace("T", " ") : draft.trim();
    if (!message || pending) return;
    setTurns((old) => [...old, { user: true, text: message }]);
    setDraft("");
    setPending(true);
    input.current?.focus();
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone }),
      });
      if (!response.ok) throw new Error(String(response.status));
      const data = await response.json();
      setTurns((old) => [
        ...old,
        {
          text: data.reply + (data.summary ? "\n\n" + data.summary : ""),
          contact: data.actions.includes("contact") && !data.booking,
          booking: data.booking,
          meeting: data.meeting,
          outOfScope: data.outOfScope,
          sources: data.sources,
        },
      ]);
    } catch (error) {
      const limited = error instanceof Error && error.message === "429";
      setTurns((old) => [
        ...old,
        {
          text: limited
            ? "Please wait a minute before trying again."
            : "I can’t reach the assistant right now. Please try again or request a consultation.",
          contact: true,
        },
      ]);
    } finally {
      setPending(false);
    }
  }

  return (
    <div key={pathname} className={styles.widget}>
      <button
        type="button"
        className={styles.launcher}
        popoverTarget="chat-options"
        aria-label="Chat with AI assistant"
      >
        <MessageCircleMore size={30} aria-hidden="true" />
      </button>
      <section
        id="chat-options"
        popover="auto"
        aria-label="AI assistant"
        className={styles.panel}
        onToggle={(event) => {
          if (event.currentTarget.matches(":popover-open")) {
            scroll();
            input.current?.focus();
          }
        }}
      >
        <button
          type="button"
          className={styles.close}
          popoverTarget="chat-options"
          popoverTargetAction="hide"
          aria-label="Close chat"
        >
          <X size={20} />
        </button>
        <h2>AI Assistant</h2>
        {intake ? (
          <Intake
            story={turns
              .filter((t) => t.user && t.text.length >= 10)
              .map((t) => t.text)
              .join("\n")
              .slice(-3000)}
            back={() => setIntake(false)}
          />
        ) : (
          <>
            <div className={styles.log} role="log" ref={log} aria-label="Chat messages">
              <p>Hi! What would you like to know about our services, pricing or availability?</p>
              {turns.map((turn, i) => (
                <p key={i} className={turn.user ? styles.user : undefined}>
                  <span className="sr-only">{turn.user ? "You" : "AI Assistant"}</span>
                  {turn.text}
                  {turn.sources?.map((s, i) => (
                    <a key={i} href={s.url} target="_blank" rel="noopener noreferrer">
                      Source · {s.title}
                    </a>
                  ))}
                  {turn.contact && <Link href={consultationHref}>{consultationLabel}</Link>}
                  {turn.booking && <a href={turn.booking}>Book a meeting</a>}
                </p>
              ))}
              {pending && <p>Looking that up…</p>}
            </div>
            {meeting?.step === "pick" && !pending && (
              <form className={styles.schedule} onSubmit={send} key={turns.length}>
                <label>
                  Date and time in Vancouver
                  <input type="datetime-local" name="meetingTime" required defaultValue={meeting.time?.replace(" ", "T")} />
                </label>
                <button type="submit">Check time</button>
              </form>
            )}
            <form onSubmit={send}>
              <input
                ref={input}
                aria-label="Your question"
                placeholder="Ask a question…"
                value={draft}
                maxLength={5000}
                onChange={(event) => setDraft(event.target.value)}
              />
              <button aria-label="Send question" disabled={pending || !draft.trim()}>
                <Send size={19} />
              </button>
            </form>
            {!meeting && !turns.at(-1)?.contact && !turns.at(-1)?.outOfScope && <button className={styles.review} onClick={() => setIntake(true)}>
              Request expert review →
            </button>}
          </>
        )}
        <small>
          Leave out confidential details. <Link href="/privacy">Privacy</Link>
        </small>
      </section>
    </div>
  );
}
