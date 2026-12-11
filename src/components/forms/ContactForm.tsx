"use client";

import { useState } from "react";
import type { Dictionary } from "@/messages";

export function ContactForm({ dict }: { dict: Dictionary }) {
  const c = dict.contactPage;
  const [senderName, setSenderName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (senderName.trim().length < 2 || contactInfo.trim().length < 5 || message.trim().length < 5) {
      setError(c.errorMessage);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName: senderName.trim(),
          contactInfo: contactInfo.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      if (!res.ok) {
        setError(c.errorMessage);
        return;
      }
      setSuccess(true);
      setSenderName("");
      setContactInfo("");
      setSubject("");
      setMessage("");
    } catch {
      setError(c.errorMessage);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="p-6 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4"
    >
      <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
        {c.formTitle}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-label-md font-label">{c.nameLabel}</span>
          <input
            type="text"
            required
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder={c.namePlaceholder}
            className="px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-md"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-label-md font-label">{c.contactInfoLabel}</span>
          <input
            type="text"
            required
            value={contactInfo}
            onChange={(e) => setContactInfo(e.target.value)}
            placeholder={c.contactInfoPlaceholder}
            className="px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-md"
          />
        </label>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-label-md font-label">{c.subjectLabel}</span>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={c.subjectPlaceholder}
          className="px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-md"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-label-md font-label">{c.messageLabel}</span>
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={c.messagePlaceholder}
          className="px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-md"
        />
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="self-start px-6 py-3 rounded bg-primary-teal text-light-on-primary text-label-lg font-label hover:bg-secondary-teal disabled:opacity-60 transition-colors btn-press"
      >
        {submitting ? c.sendingBtn : c.sendBtn}
      </button>

      {success && (
        <p role="status" className="text-body-sm text-success font-medium">
          {c.successMessage}
        </p>
      )}
      {error && (
        <p role="alert" className="text-body-sm text-light-error dark:text-dark-error font-medium">
          {error}
        </p>
      )}
    </form>
  );
}
