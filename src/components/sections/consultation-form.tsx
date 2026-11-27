"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";

const teamSizes = ["1–4", "5–10", "11–25", "26–50", "51+"];

export function ConsultationForm() {
  const [checked, setChecked] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setChecked(true);
  }

  return (
    <form
      className="consultation-form"
      id="consultation-form"
      aria-labelledby="consultation-title"
      aria-describedby="preview-note"
      onSubmit={handleSubmit}
      onChange={() => setChecked(false)}
      tabIndex={-1}
    >
      <p className="preview-note" id="preview-note">This is a design preview. Use sample details to try the form.</p>
      <fieldset className="form-fields">
        <legend className="form-help">Fields marked * are required.</legend>
        <div className="form-field">
          <label htmlFor="contact-name">Name *</label>
          <input id="contact-name" autoComplete="name" maxLength={100} placeholder="Your full name" required />
        </div>
        <div className="form-field">
          <label htmlFor="work-email">Work email *</label>
          <input id="work-email" type="email" autoComplete="email" maxLength={254} placeholder="you@company.com" aria-describedby="email-help" required />
          <span className="form-help" id="email-help">You can also use a personal email address.</span>
        </div>
        <div className="form-field">
          <label htmlFor="business-name">Business name *</label>
          <input id="business-name" autoComplete="organization" maxLength={150} placeholder="Your business name" required />
        </div>
        <div className="form-field">
          <label htmlFor="team-size">Team size *</label>
          <select id="team-size" defaultValue="" required>
            <option value="" disabled>Select team size</option>
            {teamSizes.map((size) => <option key={size}>{size} employees</option>)}
          </select>
        </div>
        <div className="form-field">
          <label htmlFor="main-challenge">Main challenge *</label>
          <textarea id="main-challenge" maxLength={2000} placeholder="Tell us what you’d like to improve." aria-describedby="challenge-help" required />
          <span className="form-help" id="challenge-help">Please leave out confidential information.</span>
        </div>
        <div className="form-field">
          <label htmlFor="website">Website (optional)</label>
          <input id="website" type="url" autoComplete="url" maxLength={2048} placeholder="https://yourbusiness.com" />
        </div>
      </fieldset>
      <p className="form-help">See how this preview handles entries in the <Link href="/privacy" className="text-link">privacy notice</Link>.</p>
      <button className="button" type="submit">Check sample form</button>
      <p className="form-status" role="status">{checked ? "Your sample form passed validation. The entries stay in this tab." : ""}</p>
    </form>
  );
}
