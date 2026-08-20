"use client";

import { useState } from "react";
import { X, Plus } from "lucide-react";

/** A simple chip-list editor for a plain string[] field, e.g. hero.roles. */
export default function StringListField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = useState("");

  function add() {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onChange([...value, trimmed]);
    setDraft("");
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm text-white/80">{label}</span>

      <div className="flex flex-wrap gap-2">
        {value.map((item, i) => (
          <span
            key={i}
            className="flex items-center gap-1.5 text-xs font-mono text-teal-300 bg-teal-400/10 border border-teal-400/20 rounded-md pl-2.5 pr-1.5 py-1"
          >
            {item}
            <button
              type="button"
              onClick={() => onChange(value.filter((_, idx) => idx !== i))}
              aria-label={`Remove ${item}`}
              className="text-teal-300/60 hover:text-red-400 transition-colors"
            >
              <X size={12} />
            </button>
          </span>
        ))}
        {value.length === 0 && <span className="text-sm text-white/30">Nothing added yet.</span>}
      </div>

      <div className="flex gap-2 max-w-sm">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder="Add and press Enter"
          className="flex-1 rounded-md border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white outline-none focus:border-blue-500"
        />
        <button
          type="button"
          onClick={add}
          className="flex items-center gap-1 text-xs font-medium text-primary-foreground bg-primary rounded-md px-3 hover:bg-primary/80 transition-colors"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}
