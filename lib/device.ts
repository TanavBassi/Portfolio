export type DeviceType = "mobile" | "tablet" | "desktop";

/** A rough reading of the user agent: good enough to know which screens to test on. */
export function readUserAgent(ua: string): { deviceType: DeviceType; browser: string; os: string } {
  const pick = (rules: [RegExp, string][]) => rules.find(([r]) => r.test(ua))?.[1] ?? "Other";
  return {
    deviceType: /ipad|tablet|kindle|silk|android(?!.*mobile)/i.test(ua) ? "tablet" : /mobi|iphone|ipod/i.test(ua) ? "mobile" : "desktop",
    browser: pick([
      [/edg(e|a|ios)?\//i, "Edge"], [/opr\/|opera/i, "Opera"], [/samsungbrowser/i, "Samsung Internet"],
      [/firefox|fxios/i, "Firefox"], [/chrome|crios/i, "Chrome"], [/safari/i, "Safari"],
    ]),
    os: pick([
      [/windows/i, "Windows"], [/iphone|ipad|ipod/i, "iOS"], [/mac os/i, "macOS"],
      [/android/i, "Android"], [/cros/i, "ChromeOS"], [/linux/i, "Linux"],
    ]),
  };
}

const INDIA: Record<string, string> = {
  AP: "Andhra Pradesh", AR: "Arunachal Pradesh", AS: "Assam", BR: "Bihar", CG: "Chhattisgarh", CT: "Chhattisgarh",
  CH: "Chandigarh", DH: "Dadra and Nagar Haveli and Daman and Diu", DL: "Delhi", GA: "Goa", GJ: "Gujarat",
  HP: "Himachal Pradesh", HR: "Haryana", JH: "Jharkhand", JK: "Jammu and Kashmir", KA: "Karnataka", KL: "Kerala",
  LA: "Ladakh", MH: "Maharashtra", ML: "Meghalaya", MN: "Manipur", MP: "Madhya Pradesh", MZ: "Mizoram",
  NL: "Nagaland", OD: "Odisha", OR: "Odisha", PB: "Punjab", PY: "Puducherry", RJ: "Rajasthan", SK: "Sikkim",
  TN: "Tamil Nadu", TG: "Telangana", TS: "Telangana", TR: "Tripura", UK: "Uttarakhand", UT: "Uttarakhand",
  UP: "Uttar Pradesh", WB: "West Bengal",
};

/** Approximate place, which Vercel works out from the connection. The IP address itself is never read or stored. */
export function readPlace(headers: Headers) {
  const country = headers.get("x-vercel-ip-country");
  const code = headers.get("x-vercel-ip-country-region");
  let city = headers.get("x-vercel-ip-city");
  try {
    city = city && decodeURIComponent(city);
  } catch {
    // Keep it as it came
  }
  return { country, region: (country === "IN" && code && INDIA[code]) || code, city };
}
