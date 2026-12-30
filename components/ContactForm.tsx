"use client";

import { useState } from "react";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body });
      if (res.ok) return setStatus("sent");
      setError((await res.json().catch(() => null))?.error ?? "Your message wasn't sent. Try again.");
    } catch {
      setError("Your message wasn't sent. Check your connection and try again.");
    }
    setStatus("idle");
  }

  if (status === "sent") return <p className="form-sent" role="status">Message sent. I&apos;ll reply by email.</p>;

  return (
    <form className="form" onSubmit={submit}>
      <label>Your name<input name="name" required maxLength={100} autoComplete="name" /></label>
      <label>Your email<input name="email" type="email" required maxLength={200} autoComplete="email" /></label>
      <label className="wide">Message<textarea name="message" required maxLength={5000} rows={5} /></label>
      {/* Hidden from people; bots fill it in and get ignored */}
      <label className="sr" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <p className="form-error wide" role="alert">{error}</p>
      <button className="btn sun" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"}</button>
    </form>
  );
}
