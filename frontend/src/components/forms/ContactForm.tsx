"use client";

import { useState } from "react";

import { PUBLIC_API_BASE } from "@/lib/api";

export function ContactForm() {
  const [startedAt] = useState(() => Date.now() / 1000);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(
    null
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setSubmitting(true);

    const form = event.currentTarget;
    const fd = new FormData(form);

    const payload = {
      name: String(fd.get("name") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      phone: String(fd.get("phone") || "").trim(),
      subject: String(fd.get("subject") || "").trim(),
      message: String(fd.get("message") || "").trim(),
      website: String(fd.get("website") || ""),
      form_started_at: startedAt,
    };

    try {
      const response = await fetch(`${PUBLIC_API_BASE}/inquiries/contact/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;

      if (response.ok) {
        setStatus({
          type: "success",
          message:
            (typeof data.detail === "string" && data.detail) ||
            "Thank you. Your message has been sent to the school office.",
        });
        form.reset();
      } else if (response.status === 429) {
        setStatus({
          type: "error",
          message: "Too many messages sent recently. Please try again later or call the office.",
        });
      } else {
        const firstError = Object.values(data).flat().find((v) => typeof v === "string");
        setStatus({
          type: "error",
          message:
            (typeof firstError === "string" && firstError) ||
            "Please check the form fields and try again.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        message: "Unable to reach the school server right now. Please call or email us directly.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form-panel" onSubmit={handleSubmit}>
      <h2>Send a Message</h2>
      <p style={{ color: "var(--muted)", margin: 0, fontSize: "0.92rem" }}>
        Have a question for the school office? Send us a message and our staff will get back to you.
      </p>

      <div className="honeypot-field" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="contact_name">Your Name *</label>
          <input id="contact_name" name="name" type="text" required maxLength={150} />
        </div>

        <div className="field">
          <label htmlFor="contact_email">Email Address *</label>
          <input id="contact_email" name="email" type="email" required />
        </div>

        <div className="field">
          <label htmlFor="contact_phone">Phone (optional)</label>
          <input id="contact_phone" name="phone" type="tel" maxLength={40} />
        </div>

        <div className="field">
          <label htmlFor="contact_subject">Subject *</label>
          <input id="contact_subject" name="subject" type="text" required maxLength={200} />
        </div>

        <div className="field full">
          <label htmlFor="contact_message">Message *</label>
          <textarea id="contact_message" name="message" rows={5} required />
        </div>
      </div>

      <div style={{ marginTop: "1.25rem" }}>
        <button type="submit" className="btn btn-blue" disabled={submitting}>
          {submitting ? "Sending..." : "Send Message"}
        </button>
      </div>

      {status ? (
        <p
          role="status"
          aria-live="polite"
          className={`form-status ${
            status.type === "success" ? "form-status-success" : "form-status-error"
          }`}
        >
          {status.message}
        </p>
      ) : null}
    </form>
  );
}
