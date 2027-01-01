"use client";

import { useSyncExternalStore } from "react";
import { consent, setConsent } from "@/lib/track";

const listeners = new Set<() => void>();
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

/** Lets a visitor see and change their answer, on the privacy page. */
export default function ConsentChoice() {
  // The answer lives in a cookie, which the server doesn't read: null until the page is running
  const answer = useSyncExternalStore(subscribe, () => consent() ?? "none", () => null);
  if (answer === null) return null;

  const granted = answer === "granted";
  return (
    <div className="consent-choice">
      <p role="status">{granted ? "Right now your visits are counted in detail." : "Right now your visits are not counted in detail."}</p>
      <button className="btn line" onClick={() => { setConsent(!granted); listeners.forEach((f) => f()); }}>
        {granted ? "Stop counting my visits" : "Count my visits"}
      </button>
    </div>
  );
}
