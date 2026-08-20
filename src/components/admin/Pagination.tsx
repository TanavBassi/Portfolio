"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  page,
  pageCount,
  basePath,
}: {
  page: number;
  pageCount: number;
  basePath: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function goTo(next: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(next));
    router.push(`${basePath}?${params.toString()}`);
  }

  if (pageCount <= 1) return null;

  return (
    <div className="flex items-center justify-between pt-2">
      <span className="text-xs text-white/40">
        Page {page} of {pageCount}
      </span>
      <div className="flex items-center gap-2">
        <button
          onClick={() => goTo(page - 1)}
          disabled={page <= 1}
          className="flex items-center gap-1 text-xs text-white/60 hover:text-white transition-colors rounded-md border border-white/10 px-2.5 py-1.5 disabled:opacity-30 disabled:pointer-events-none"
        >
          <ChevronLeft size={14} /> Prev
        </button>
        <button
          onClick={() => goTo(page + 1)}
          disabled={page >= pageCount}
          className="flex items-center gap-1 text-xs text-white/60 hover:text-white transition-colors rounded-md border border-white/10 px-2.5 py-1.5 disabled:opacity-30 disabled:pointer-events-none"
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
