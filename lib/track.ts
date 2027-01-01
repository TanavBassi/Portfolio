// Visit counting, in the browser. Everything except countVisit() waits for the visitor to agree.

const YEAR = 365 * 24 * 60 * 60;
// Named for this version of the notice: if it ever records more, rename it so people are asked again
const CONSENT = "consent-v2";

const read = (name: string) => document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1];
const write = (name: string, value: string, age = YEAR) => {
  document.cookie = `${name}=${value}; max-age=${age}; path=/; SameSite=Lax`;
};

export const consent = () => read(CONSENT) as "granted" | "denied" | undefined;

const post = (url: string, body?: unknown) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}), keepalive: true });

let counted = false;
/** The anonymous total: one number a day, with nothing about the visitor. */
export function countVisit() {
  if (counted) return;
  counted = true;
  post("/api/visit").catch(() => {});
}

/** What was clicked, in words: "Download CV", "Open live site for College ERP". */
function labelOf(target: EventTarget | null) {
  const el = (target as Element | null)?.closest?.<HTMLElement>("a[href], button");
  if (!el || el.closest(".consent, .consent-choice")) return "";
  const href = el.getAttribute("href") ?? "";
  if (href.startsWith("mailto:")) return "Email address";
  if (href.endsWith(".pdf")) return "Download CV";
  return (el.getAttribute("aria-label") ?? el.querySelector("b")?.textContent ?? el.textContent ?? "").replace(/\s+/g, " ").trim();
}

let stop: (() => void) | undefined;

function start() {
  if (stop) return;
  let sessionId = read("sessionId");
  if (!sessionId) write("sessionId", (sessionId = crypto.randomUUID()));

  let id: string | null = null;
  let visible = 0;
  let since = document.hidden ? 0 : performance.now();
  const begun = post("/api/track", {
    path: location.pathname,
    referrer: document.referrer || null,
    screen: `${screen.width} × ${screen.height}`,
    language: navigator.language,
    sessionId,
  }).then((r) => r.json()).then((r) => { id = r.id; }).catch(() => {});

  // Only time with the tab in front counts. It is sent each time the tab is hidden or closed.
  const onVisibility = () => {
    if (!document.hidden) { since = performance.now(); return; }
    if (since) visible += performance.now() - since;
    since = 0;
    if (id) navigator.sendBeacon("/api/track/update", JSON.stringify({ id, seconds: visible / 1000 }));
  };
  const onClick = (e: MouseEvent) => {
    const click = labelOf(e.target);
    if (click) void begun.then(() => { if (id) post("/api/track/update", { id, click }).catch(() => {}); });
  };
  document.addEventListener("visibilitychange", onVisibility);
  document.addEventListener("click", onClick, true);
  stop = () => {
    document.removeEventListener("visibilitychange", onVisibility);
    document.removeEventListener("click", onClick, true);
    stop = undefined;
  };
}

export function startIfAllowed() {
  if (consent() === "granted") start();
}

export function setConsent(granted: boolean) {
  write(CONSENT, granted ? "granted" : "denied");
  if (granted) return start();
  stop?.();
  write("sessionId", "", 0);
}
