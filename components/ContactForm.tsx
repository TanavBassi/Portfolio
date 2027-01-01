"use client";

import { useRef, useState } from "react";
import gsap from "gsap";

type Status = "idle" | "sending" | "done" | "sent";
const LABEL: Record<Status, string> = { idle: "Send message", sending: "Sending…", done: "Sent", sent: "Sent" };

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const bar = useRef<HTMLElement>(null);

  const fill = (to: number, duration: number) => gsap.to(bar.current, { scaleX: to, duration, ease: "power2.out", overwrite: true });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    setStatus("sending");
    setError("");
    // Moves quickly, then slows down short of the end until the server answers
    fill(0.85, 4);
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body });
      if (res.ok) {
        await fill(1, 0.35);
        setStatus("done");
        setTimeout(() => setStatus("sent"), 1100);
        return;
      }
      setError((await res.json().catch(() => null))?.error ?? "Your message wasn't sent. Try again.");
    } catch {
      setError("Your message wasn't sent. Check your connection and try again.");
    }
    fill(0, 0.3);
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
      <button className={`btn sun send ${status}`} disabled={status !== "idle"}>
        <i ref={bar} aria-hidden="true" />
        <span aria-live="polite">
          {status === "done" && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5.5 5.5L20 7" /></svg>}
          {LABEL[status]}
        </span>
      </button>
    </form>
  );
}
