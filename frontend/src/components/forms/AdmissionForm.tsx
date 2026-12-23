"use client";

import { useState } from "react";

import { PUBLIC_API_BASE } from "@/lib/api";

const GRADE_OPTIONS = [
  "Playgroup / Nursery",
  "LKG / UKG",
  "Grade 1",
  "Grade 2",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Other / Confirm with office",
];

export function AdmissionForm() {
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
      student_name: String(fd.get("student_name") || "").trim(),
      date_of_birth: String(fd.get("date_of_birth") || "").trim(),
      applying_grade: String(fd.get("applying_grade") || "").trim(),
      parent_name: String(fd.get("parent_name") || "").trim(),
      phone: String(fd.get("phone") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      message: String(fd.get("message") || "").trim(),
      website: String(fd.get("website") || ""),
      form_started_at: startedAt,
    };

    try {
      const response = await fetch(`${PUBLIC_API_BASE}/inquiries/admissions/`, {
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
            "Thank you. Your admission enquiry has been received by the school office.",
        });
        form.reset();
      } else if (response.status === 429) {
        setStatus({
          type: "error",
          message: "Too many submissions from this device. Please try again later or call the office.",
        });
      } else {
        const firstError = Object.values(data).flat().find((v) => typeof v === "string");
        setStatus({
          type: "error",
          message:
            (typeof firstError === "string" && firstError) ||
            "Please check the highlighted details and try again.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        message: "Unable to reach the school server right now. Please call the office directly.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form-panel" onSubmit={handleSubmit} noValidate={false}>
      <h2>Online Admission Enquiry</h2>
      <p style={{ color: "var(--muted)", margin: 0, fontSize: "0.92rem" }}>
        Submitting this form sends your enquiry directly to the admissions office.
      </p>

      <div className="honeypot-field" aria-hidden="true">
        <label htmlFor="adm-website">Website</label>
        <input id="adm-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="student_name">Student Full Name *</label>
          <input id="student_name" name="student_name" type="text" required maxLength={150} />
        </div>

        <div className="field">
          <label htmlFor="date_of_birth">Date of Birth (AD) *</label>
          <input id="date_of_birth" name="date_of_birth" type="date" required />
        </div>

        <div className="field">
          <label htmlFor="applying_grade">Applying Grade *</label>
          <select id="applying_grade" name="applying_grade" required defaultValue="">
            <option value="" disabled>
              Select grade
            </option>
            {GRADE_OPTIONS.map((grade) => (
              <option key={grade} value={grade}>
                {grade}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="parent_name">Parent / Guardian Name *</label>
          <input id="parent_name" name="parent_name" type="text" required maxLength={150} />
        </div>

        <div className="field">
          <label htmlFor="phone">Phone Number *</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            placeholder="+977-98XXXXXXXX"
            maxLength={40}
          />
        </div>

        <div className="field">
          <label htmlFor="email">Email (optional)</label>
          <input id="email" name="email" type="email" placeholder="parent@example.com" />
        </div>

        <div className="field full">
          <label htmlFor="message">Additional Notes (optional)</label>
          <textarea
            id="message"
            name="message"
            rows={4}
            placeholder="Previous school, transport needs, or any questions..."
          />
        </div>
      </div>

      <div style={{ marginTop: "1.25rem" }}>
        <button type="submit" className="btn btn-blue" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Admission Enquiry"}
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
