"use client";

import { useState } from "react";
import { Pencil, Trash2, Plus } from "lucide-react";
import type { TableSectionKey } from "@/lib/content/registry";
import Drawer from "@/components/ui/Drawer";
import ImageField from "@/components/admin/ImageField";

export type SelectOption = string | { label: string; value: string };

export type FieldDef = {
  name: string;
  label: string;
  type: "text" | "textarea" | "tags" | "lines" | "number" | "boolean" | "select" | "date" | "image";
  options?: SelectOption[];
};

type Row = Record<string, unknown> & { id: string };

function optionValue(opt: SelectOption): string {
  return typeof opt === "string" ? opt : opt.value;
}
function optionLabel(opt: SelectOption): string {
  return typeof opt === "string" ? opt : opt.label;
}

function emptyValueFor(field: FieldDef): unknown {
  switch (field.type) {
    case "tags":
    case "lines":
      return [];
    case "boolean":
      return false;
    case "number":
      return 0;
    case "select":
      return field.options?.[0] ? optionValue(field.options[0]) : "";
    default:
      return "";
  }
}

// Dates arrive as native Date instances (Next.js preserves them across the
// server→client boundary) — not strings — so both formatters need to handle
// Date objects explicitly rather than falling through to String(value).
function toISODate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "string") return value.slice(0, 10);
  return "";
}

function toInputValue(field: FieldDef, value: unknown): string {
  if (value == null) return "";
  if (field.type === "tags" && Array.isArray(value)) return value.join(", ");
  if (field.type === "lines" && Array.isArray(value)) return value.join("\n");
  if (field.type === "date") return toISODate(value);
  return String(value);
}

function fromInputValue(field: FieldDef, raw: string): unknown {
  switch (field.type) {
    case "number":
      return Number(raw) || 0;
    case "boolean":
      return raw === "true";
    default:
      return raw;
  }
}

/** Lists stay as typed text while editing, so commas and new lines work. Split them on save. */
function toSavedValue(field: FieldDef, value: unknown): unknown {
  if (typeof value === "string" && (field.type === "tags" || field.type === "lines")) {
    return value.split(field.type === "tags" ? "," : "\n").map((s) => s.trim()).filter(Boolean);
  }
  return value;
}

function displayValue(row: Row, field: FieldDef): string {
  const v = row[field.name];
  if (field.type === "boolean") return v ? "Yes" : "No";
  if (field.type === "tags" && Array.isArray(v)) return v.join(", ") || "—";
  if (field.type === "date") return toISODate(v) || "—";
  if (field.type === "select" && field.options?.length) {
    const match = field.options.find((opt) => optionValue(opt) === String(v));
    if (match) return optionLabel(match);
  }
  return v == null || v === "" ? "—" : String(v);
}

export default function SectionTableEditor({
  section,
  fields,
  columns,
  initialRows,
  titleField = "title",
}: {
  section: TableSectionKey;
  fields: FieldDef[];
  /** which field names to show as table columns; defaults to [titleField] */
  columns?: string[];
  initialRows: Row[];
  titleField?: string;
}) {
  const shownColumns = columns ?? [titleField];
  const [rows, setRows] = useState<Row[]>(initialRows);
  const [editing, setEditing] = useState<Row | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function startNew() {
    const draft: Row = { id: "" };
    for (const f of fields) draft[f.name] = emptyValueFor(f);
    setEditing(draft);
    setError(null);
  }

  function startEdit(row: Row) {
    setEditing({ ...row });
    setError(null);
  }

  function close() {
    setEditing(null);
    setError(null);
  }

  async function handleSave() {
    if (!editing) return;
    setSaving(true);
    setError(null);

    // Only send the fields this editor actually declares — `editing` can
    // carry extra data (e.g. a nested relation object from a list() query
    // that included one for display purposes), and forwarding that as-is
    // would reach Prisma's update() with a shape it doesn't expect.
    const payload: Record<string, unknown> = { id: editing.id };
    for (const f of fields) payload[f.name] = toSavedValue(f, editing[f.name]);
    if (!payload.id) delete payload.id;

    const res = await fetch(`/api/content/${section}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Save failed.");
      return;
    }

    const saved = (await res.json()) as Row;
    setRows((prev) => {
      const exists = prev.some((r) => r.id === saved.id);
      return exists ? prev.map((r) => (r.id === saved.id ? saved : r)) : [...prev, saved];
    });
    close();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this entry?")) return;
    const res = await fetch(`/api/content/${section}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setRows((prev) => prev.filter((r) => r.id !== id));
      return;
    }
    const body = await res.json().catch(() => null);
    alert(body?.error ?? "Delete failed — it may still be referenced elsewhere.");
  }

  const isNew = editing !== null && !editing.id;

  return (
    <div className="flex flex-col gap-4">
      <button
        onClick={startNew}
        className="self-start flex items-center gap-1.5 text-xs font-medium text-primary-foreground bg-primary rounded-md px-3 py-1.5 hover:bg-primary/80 transition-colors"
      >
        <Plus size={14} /> Add
      </button>

      <div className="rounded-lg border border-white/10 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10">
              {shownColumns.map((col) => {
                const field = fields.find((f) => f.name === col);
                return (
                  <th
                    key={col}
                    className="text-left text-xs font-medium text-white/60 px-4 py-2.5 whitespace-nowrap"
                  >
                    {field?.label ?? col}
                  </th>
                );
              })}
              <th className="w-20" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={shownColumns.length + 1} className="px-4 py-6 text-center text-white/50">
                  Nothing here yet — click Add.
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-white/5 last:border-b-0">
                {shownColumns.map((col) => {
                  const field = fields.find((f) => f.name === col)!;
                  const raw = row[col];
                  return (
                    <td key={col} className="px-4 py-2.5 text-white/80 whitespace-nowrap">
                      {field.type === "image" && typeof raw === "string" && raw ? (
                        <div className="flex items-center gap-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={raw} alt="" className="size-6 rounded object-cover" />
                          <span className="text-xs text-white/60">image</span>
                        </div>
                      ) : (
                        displayValue(row, field)
                      )}
                    </td>
                  );
                })}
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-3 justify-end">
                    <button
                      onClick={() => startEdit(row)}
                      aria-label="Edit"
                      className="text-white/50 hover:text-blue-400 transition-colors"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(row.id)}
                      aria-label="Delete"
                      className="text-white/50 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Drawer open={editing !== null} onClose={close} title={isNew ? "Add entry" : "Edit entry"}>
        {editing && (
          <div className="flex flex-col gap-4">
            {fields.map((field) => (
              <label key={field.name} className="flex flex-col gap-1 text-sm text-white/80">
                {field.label}
                {field.type === "image" ? (
                  <ImageField
                    value={toInputValue(field, editing[field.name])}
                    onChange={(url) => setEditing({ ...editing, [field.name]: url })}
                    folder={section}
                  />
                ) : field.type === "textarea" || field.type === "lines" ? (
                  <textarea
                    rows={6}
                    value={toInputValue(field, editing[field.name])}
                    onChange={(e) =>
                      setEditing({ ...editing, [field.name]: fromInputValue(field, e.target.value) })
                    }
                    className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                  />
                ) : field.type === "boolean" ? (
                  <select
                    value={String(editing[field.name] ?? false)}
                    onChange={(e) =>
                      setEditing({ ...editing, [field.name]: fromInputValue(field, e.target.value) })
                    }
                    className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                  >
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </select>
                ) : field.type === "select" ? (
                  <select
                    value={toInputValue(field, editing[field.name])}
                    onChange={(e) =>
                      setEditing({ ...editing, [field.name]: fromInputValue(field, e.target.value) })
                    }
                    className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                  >
                    {field.options?.map((opt) => (
                      <option key={optionValue(opt)} value={optionValue(opt)}>
                        {optionLabel(opt)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type === "date" ? "date" : field.type === "number" ? "number" : "text"}
                    value={toInputValue(field, editing[field.name])}
                    onChange={(e) =>
                      setEditing({ ...editing, [field.name]: fromInputValue(field, e.target.value) })
                    }
                    className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                  />
                )}
                {field.type === "tags" && <span className="text-xs text-white/50">Separate with commas</span>}
                {field.type === "lines" && <span className="text-xs text-white/50">One per line</span>}
              </label>
            ))}

            {error && <p className="text-sm text-red-400">{error}</p>}

            <div className="flex gap-3">
              <button
                onClick={handleSave}
                disabled={saving}
                className="rounded-md bg-primary text-primary-foreground text-sm font-medium px-5 py-2 hover:bg-primary/80 transition-colors disabled:opacity-50"
              >
                {saving ? "Saving…" : isNew ? "Add" : "Save"}
              </button>
              <button
                onClick={close}
                className="rounded-md border border-white/10 text-sm text-white/70 px-5 py-2 hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
