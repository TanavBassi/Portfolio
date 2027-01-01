"use client";

import { useEffect, useState } from "react";
import { consent, setConsent } from "@/lib/track";

/** Lets a visitor see and change their answer, on the privacy page. */
export default function ConsentChoice() {
  const [answer, setAnswer] = useState<ReturnType<typeof consent> | null>(null);
  useEffect(() => setAnswer(consent()), []);
  if (answer === null) return null;

  const granted = answer === "granted";
  return (
    <div className="consent-choice">
      <p role="status">{granted ? "Right now your visits are counted in detail." : "Right now your visits are not counted in detail."}</p>
      <button className="btn line" onClick={() => { setConsent(!granted); setAnswer(granted ? "denied" : "granted"); }}>
        {granted ? "Stop counting my visits" : "Count my visits"}
      </button>
    </div>
  );
}
