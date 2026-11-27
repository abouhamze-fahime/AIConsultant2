"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import type { ConsultationInput } from "@/features/consultation/schema";
import { teamSizes } from "@/features/consultation/team-sizes";

type FieldErrors = Partial<Record<keyof ConsultationInput, string>>;
type FormStatus =
  | { state: "idle" | "pending" }
  | { state: "checked" | "saved" | "unconfirmed"; message: string }
  | { state: "invalid"; message: string; fields?: FieldErrors };

const retryMessage = "We couldn’t confirm whether your request was saved. Please try again. Your details are still here.";

export function ConsultationForm({ mode }: { mode: "preview" | "local" | "production" | "unavailable" }) {
  const [status, setStatus] = useState<FormStatus>({ state: "idle" });
  const attempt = useRef<{ key: string; body: string } | null>(null);
  const pending = useRef(false);
  const fields = status.state === "invalid" ? status.fields : undefined;
  const locked = mode === "unavailable" || status.state === "pending" || status.state === "unconfirmed" || status.state === "saved";
  const buttonLabel = mode === "preview" ? "Check sample form" : mode === "local" ? "Save sample request" : "Send request";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "unavailable" || pending.current || status.state === "saved") return;
    if (mode === "preview") {
      setStatus({ state: "checked", message: "Your sample form passed validation. The entries stay in this tab." });
      return;
    }

    if (!attempt.current) {
      attempt.current = {
        key: crypto.randomUUID(),
        body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
      };
    }
    const retrying = status.state === "unconfirmed";
    pending.current = true;
    setStatus({ state: "pending" });

    try {
      const response = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": attempt.current.key },
        body: attempt.current.body,
      });
      const result = await response.json();
      if (response.status === 202 && result.ok === true && result.status === "saved") {
        setStatus({ state: "saved", message: result.message });
        attempt.current = null;
        return;
      }
      const canStartAgain = result.status === "conflict"
        || (!retrying && ["invalid", "unavailable", "rate-limited"].includes(result.status));
      if (canStartAgain && typeof result.message === "string") {
        setStatus({ state: "invalid", message: result.message, fields: result.fields });
        attempt.current = null;
        return;
      }
      if (retrying && result.status === "rate-limited") {
        setStatus({ state: "unconfirmed", message: "Please wait before retrying. Your details are still here." });
        return;
      }
    } catch {
      // Retain the same key and data in case the database saved the request.
    } finally {
      pending.current = false;
    }

    setStatus({ state: "unconfirmed", message: retryMessage });
  }

  return (
    <form
      className="consultation-form"
      id="consultation-form"
      method="post"
      aria-labelledby="consultation-title"
      aria-describedby={mode === "production" ? undefined : "preview-note"}
      onSubmit={handleSubmit}
      onChange={() => {
        if (!locked) setStatus({ state: "idle" });
      }}
      tabIndex={-1}
    >
      {mode !== "production" && (
        <p className="preview-note" id="preview-note">
          {mode === "local" && "Supabase test mode is enabled. Use fictional details to try saving a request."}
          {mode === "preview" && "This is a design preview. Use sample details to try the form."}
          {mode === "unavailable" && "The consultation form is temporarily unavailable."}
        </p>
      )}
      <fieldset className="form-fields" disabled={locked}>
        <legend className="form-help">Fields marked * are required.</legend>
        <div className="form-field">
          <label htmlFor="contact-name">Name *</label>
          <input id="contact-name" name="name" autoComplete="name" maxLength={120} placeholder="Your full name" aria-invalid={Boolean(fields?.name) || undefined} aria-describedby={fields?.name ? "name-error" : undefined} required />
          {fields?.name && <span className="form-help" id="name-error">{fields.name}</span>}
        </div>
        <div className="form-field">
          <label htmlFor="work-email">Work email *</label>
          <input id="work-email" name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@company.com" aria-invalid={Boolean(fields?.email) || undefined} aria-describedby="email-help" required />
          <span className="form-help" id="email-help">{fields?.email ?? "You can also use a personal email address."}</span>
        </div>
        <div className="form-field">
          <label htmlFor="business-name">Business name *</label>
          <input id="business-name" name="businessName" autoComplete="organization" maxLength={160} placeholder="Your business name" aria-invalid={Boolean(fields?.businessName) || undefined} aria-describedby={fields?.businessName ? "business-error" : undefined} required />
          {fields?.businessName && <span className="form-help" id="business-error">{fields.businessName}</span>}
        </div>
        <div className="form-field">
          <label htmlFor="team-size">Team size *</label>
          <select id="team-size" name="teamSize" defaultValue="" aria-invalid={Boolean(fields?.teamSize) || undefined} aria-describedby={fields?.teamSize ? "team-error" : undefined} required>
            <option value="" disabled>Select team size</option>
            {teamSizes.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
          {fields?.teamSize && <span className="form-help" id="team-error">{fields.teamSize}</span>}
        </div>
        <div className="form-field">
          <label htmlFor="main-challenge">Main challenge *</label>
          <textarea id="main-challenge" name="mainChallenge" minLength={10} maxLength={3000} placeholder="Tell us what you’d like to improve." aria-invalid={Boolean(fields?.mainChallenge) || undefined} aria-describedby="challenge-help" required />
          <span className="form-help" id="challenge-help">{fields?.mainChallenge ?? "Please leave out confidential information."}</span>
        </div>
        <div className="form-field">
          <label htmlFor="website">Website (optional)</label>
          <input id="website" name="website" type="url" autoComplete="url" maxLength={2048} placeholder="https://yourbusiness.com" aria-invalid={Boolean(fields?.website) || undefined} aria-describedby={fields?.website ? "website-error" : undefined} />
          {fields?.website && <span className="form-help" id="website-error">{fields.website}</span>}
        </div>
      </fieldset>
      <p className="form-help">See how your entries are handled in the <Link href="/privacy" className="text-link">privacy notice</Link>.</p>
      <button className="button" type="submit" disabled={mode === "unavailable" || status.state === "pending" || status.state === "saved"}>
        {status.state === "pending" ? "Saving request…" : buttonLabel}
      </button>
      <p className="form-status" role="status">{"message" in status ? status.message : ""}</p>
    </form>
  );
}
