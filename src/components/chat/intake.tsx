"use client";

import { useRef, useState, type FormEvent } from "react";
import { teamSizes } from "@/features/consultation/team-sizes";
import styles from "./chat-widget.module.css";

export function Intake({ story, back }: { story: string; back: () => void }) {
  const key = useRef("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    key.current ||= crypto.randomUUID();
    setBusy(true);
    try {
      const result = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": key.current },
        body: JSON.stringify({ ...data, source: "chat", consent: true, language: navigator.language }),
      });
      const json = await result.json();
      setSaved(result.ok && json.status === "saved");
      setMessage((json.fields && Object.values(json.fields).join(" ")) || json.message);
    } catch {
      setMessage("Save not confirmed. Retry without changing the details.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={styles.intake}>
      {!saved && (
        <form
          onSubmit={submit}
          onChange={() => {
            key.current = "";
            setMessage("");
          }}
        >
          <fieldset disabled={busy}>
            <legend>Review your consultation request</legend>
            <p>Edit the text below. Only include details you want to share with a consultant.</p>
            <label>
              Project summary
              <textarea
                name="mainChallenge"
                defaultValue={story.slice(0, 3000)}
                required
                minLength={10}
                maxLength={3000}
                rows={4}
              />
            </label>
            <label>
              Name
              <input name="name" autoComplete="name" required maxLength={120} />
            </label>
            <label>
              Email
              <input name="email" type="email" required autoComplete="email" maxLength={254} />
            </label>
            <label>
              Business or individual
              <input name="businessName" placeholder="Business name or Individual" required maxLength={160} />
            </label>
            <label>
              Team size
              <select name="teamSize">
                {teamSizes.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
            {["tools", "goal", "budget", "timeline"].map((k) => (
              <label key={k}>
                {k} (optional)
                <input name={k} maxLength={300} />
              </label>
            ))}
            <label>
              <input type="checkbox" required /> Save this request for expert review and email follow-up. AI
              may help prepare a draft.
            </label>
            <button disabled={busy}>{busy ? "Saving…" : "Confirm and submit"}</button>
          </fieldset>
        </form>
      )}
      <p role="status">{message}</p>
      <button type="button" disabled={busy} onClick={back}>
        Back to chat
      </button>
    </div>
  );
}
