/** The dashboard shows Indian time, wherever the server runs. */
export const TIME_ZONE = "Asia/Kolkata";
const OFFSET = "+05:30";

/** "2027-01-31" in India */
export const dayOf = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
/** The moment a day starts in India */
export const startOfDay = (day: string) => new Date(`${day}T00:00:00${OFFSET}`);
export const clock = (d: Date) =>
  d.toLocaleTimeString("en-IN", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit" });
export const duration = (s: number) => (s < 60 ? `${s} sec` : `${Math.floor(s / 60)} min ${s % 60} sec`);
