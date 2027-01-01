"use client";

import { useRouter } from "next/navigation";
import { dayOf } from "@/lib/time";
import { ChevronLeft, ChevronRight } from "lucide-react";

function shiftDate(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function DateFilter({ date }: { date: string }) {
  const router = useRouter();

  function goTo(next: string) {
    router.push(`/admin/activity?date=${next}`);
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => goTo(shiftDate(date, -1))}
        aria-label="Previous day"
        className="text-white/50 hover:text-white transition-colors rounded-md border border-white/10 p-1.5"
      >
        <ChevronLeft size={14} />
      </button>

      <input
        type="date"
        value={date}
        onChange={(e) => e.target.value && goTo(e.target.value)}
        className="rounded-md border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white outline-none focus:border-blue-500"
      />

      <button
        onClick={() => goTo(shiftDate(date, 1))}
        aria-label="Next day"
        className="text-white/50 hover:text-white transition-colors rounded-md border border-white/10 p-1.5"
      >
        <ChevronRight size={14} />
      </button>

      <button
        onClick={() => goTo(dayOf(new Date()))}
        className="text-xs text-white/50 hover:text-white transition-colors ml-1"
      >
        Today
      </button>
    </div>
  );
}
