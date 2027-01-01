// Visit counting, in the browser. Everything except countVisit() waits for the visitor to agree.

const YEAR = 365 * 24 * 60 * 60;
// Kept for this tab only, so every new visit is asked again
const CONSENT = "consent";

const read = (name: string) => document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1];
const write = (name: string, value: string, age = YEAR) => {
  document.cookie = `${name}=${value}; max-age=${age}; path=/; SameSite=Lax`;
};

type Answer = "granted" | "denied";
let answer: Answer | undefined; // for browsers that block storage
export const consent = (): Answer | undefined => {
  try {
    return (sessionStorage.getItem(CONSENT) as Answer | null) ?? answer;
  } catch {
    return answer;
  }
};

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
let visit: Promise<string | null> = Promise.resolve(null);

/** Asks the browser where the visitor is. The browser asks them first, every time it needs to. */
function shareTown() {
  navigator.geolocation?.getCurrentPosition(async ({ coords }) => {
    const id = await visit;
    if (id) post("/api/track/update", { id, lat: Number(coords.latitude.toFixed(2)), lon: Number(coords.longitude.toFixed(2)) }).catch(() => {});
  }, () => {}, { timeout: 15_000, maximumAge: 600_000 });
}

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

  visit = begun.then(() => id);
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
  if (consent() !== "granted") return;
  start();
  // On later visits only if the browser already has their permission, so nothing pops up
  navigator.permissions?.query({ name: "geolocation" }).then((p) => { if (p.state === "granted") shareTown(); }).catch(() => {});
}

export function setConsent(granted: boolean) {
  answer = granted ? "granted" : "denied";
  try {
    sessionStorage.setItem(CONSENT, answer);
  } catch {
    // Remembered until the page is closed
  }
  if (granted) {
    start();
    shareTown();
    return;
  }
  stop?.();
  write("sessionId", "", 0);
}
