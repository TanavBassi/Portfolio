export type DeviceType = "mobile" | "tablet" | "desktop";

// Deliberately simple heuristic — no dependency, good enough for
// "which device shape is this visitor on" in the analytics dashboard.
export function deviceTypeFromUserAgent(userAgent: string | null): DeviceType {
  if (!userAgent) return "desktop";
  const ua = userAgent.toLowerCase();

  if (/ipad|tablet|nexus 7|nexus 10|kfapwi/.test(ua)) return "tablet";
  if (/mobile|iphone|ipod|android(?!.*tablet)|blackberry|windows phone/.test(ua)) {
    return "mobile";
  }
  return "desktop";
}
