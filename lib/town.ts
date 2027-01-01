import { clientIp, tooMany } from "@/lib/rate-limit";

/**
 * The town, district and state at a position the visitor chose to share. The position is rounded to about a
 * kilometre, looked up at OpenStreetMap from this server, and then forgotten.
 */
export async function townAt(req: Request, lat: number, lon: number) {
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180 || tooMany(`town:${clientIp(req)}`, 5, 10)) return null;
  const query = new URLSearchParams({ format: "jsonv2", zoom: "13", "accept-language": "en", lat: lat.toFixed(2), lon: lon.toFixed(2) });
  const res = await fetch(`https://nominatim.openstreetmap.org/reverse?${query}`, {
    headers: { "User-Agent": "portfolio-visit-counter/1.0" },
    signal: AbortSignal.timeout(6000),
  }).catch(() => null);
  const a = ((await res?.json().catch(() => null)) as { address?: Record<string, string> } | null)?.address;
  const city = a?.city ?? a?.town ?? a?.municipality ?? a?.village ?? a?.county;
  const district = a?.state_district ?? a?.county;
  const place = [...new Set([city, district])].filter(Boolean).join(", ");
  return a && place ? { city: place, region: a.state ?? null, country: a.country_code?.toUpperCase() ?? null } : null;
}
