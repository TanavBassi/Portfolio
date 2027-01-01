"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Trash2, Plus } from "lucide-react";
import FileField from "@/components/admin/FileField";
import Drawer from "@/components/ui/Drawer";

export type ArrayFieldDef = {
  name: string;
  label: string;
  type: "text" | "textarea" | "image" | "boolean" | "select";
  options?: string[];
};

type Row = Record<string, unknown>;

function defaultRow(fields: ArrayFieldDef[]): Row {
  const row: Row = {};
  for (const f of fields) row[f.name] = f.type === "boolean" ? true : f.type === "select" ? (f.options?.[0] ?? "") : "";
  return row;
}

function displayValue(row: Row, field: ArrayFieldDef): string {
  const v = row[field.name];
  if (field.type === "boolean") return v ? "Yes" : "No";
  return v == null || v === "" ? "—" : String(v);
}

/**
 * A table of objects that lives inside a larger JSON section (e.g.
 * navbar.items, contact.socials). Add/Edit open a right-side drawer;
 * the parent form owns the actual array and persists it on Save.
 */
export default function ArrayTableField({
  title,
  value,
  onChange,
  fields,
  columns,
}: {
  title: string;
  value: Row[];
  onChange: (next: Row[]) => void;
  fields: ArrayFieldDef[];
  columns: string[];
}) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draft, setDraft] = useState<Row | null>(null);

  function openAdd() {
    setEditingIndex(-1);
    setDraft(defaultRow(fields));
  }

  function openEdit(i: number) {
    setEditingIndex(i);
    setDraft({ ...value[i] });
  }

  function close() {
    setEditingIndex(null);
    setDraft(null);
  }

  function save() {
    if (!draft) return;
    if (editingIndex === -1) {
      onChange([...value, draft]);
    } else if (editingIndex !== null) {
      onChange(value.map((row, i) => (i === editingIndex ? draft : row)));
    }
    close();
  }

  function moveUp(i: number) {
    const next = [...value];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    onChange(next);
  }

  function remove(i: number) {
    onChange(value.filter((_, idx) => idx !== i));
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-white/70">{title}</h3>
        <button
          type="button"
          onClick={openAdd}
          className="flex items-center gap-1.5 text-xs font-medium text-primary-foreground bg-primary rounded-md px-3 py-1.5 hover:bg-primary/80 transition-colors"
        >
          <Plus size={14} /> Add
        </button>
      </div>

      <div className="rounded-lg border border-white/10 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10">
              {columns.map((col) => {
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
            {value.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-6 text-center text-white/50">
                  Nothing here yet — click Add.
                </td>
              </tr>
            )}
            {value.map((row, i) => (
              <tr key={i} className="border-b border-white/5 last:border-b-0">
                {columns.map((col) => {
                  const field = fields.find((f) => f.name === col)!;
                  return (
                    <td key={col} className="px-4 py-2.5 text-white/80 whitespace-nowrap">
                      {displayValue(row, field)}
                    </td>
                  );
                })}
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-3 justify-end">
                    <button
                      type="button"
                      onClick={() => moveUp(i)}
                      disabled={i === 0}
                      aria-label="Move up"
                      className="text-white/60 hover:text-white transition-colors disabled:opacity-20"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveUp(i + 1)}
                      disabled={i === value.length - 1}
                      aria-label="Move down"
                      className="text-white/60 hover:text-white transition-colors disabled:opacity-20"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(i)}
                      aria-label="Edit"
                      className="text-white/50 hover:text-blue-400 transition-colors"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(i)}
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

      <Drawer
        open={editingIndex !== null}
        onClose={close}
        title={editingIndex === -1 ? "Add entry" : "Edit entry"}
      >
        {draft && (
          <div className="flex flex-col gap-4">
            {fields.map((field) => (
              <label key={field.name} className="flex flex-col gap-1 text-sm text-white/80">
                {field.label}
                {field.type === "boolean" ? (
                  <select
                    value={String(draft[field.name] ?? true)}
                    onChange={(e) => setDraft({ ...draft, [field.name]: e.target.value === "true" })}
                    className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                  >
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                ) : field.type === "select" ? (
                  <select
                    value={String(draft[field.name] ?? "")}
                    onChange={(e) => setDraft({ ...draft, [field.name]: e.target.value })}
                    className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                  >
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : field.type === "image" ? (
                  <FileField
                    value={String(draft[field.name] ?? "")}
                    onChange={(url) => setDraft({ ...draft, [field.name]: url })}
                    folder="sections"
                  />
                ) : field.type === "textarea" ? (
                  <textarea
                    rows={5}
                    value={String(draft[field.name] ?? "")}
                    onChange={(e) => setDraft({ ...draft, [field.name]: e.target.value })}
                    className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                  />
                ) : (
                  <input
                    type="text"
                    value={String(draft[field.name] ?? "")}
                    onChange={(e) => setDraft({ ...draft, [field.name]: e.target.value })}
                    className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                  />
                )}
              </label>
            ))}

            <div className="flex gap-3 mt-2">
              <button
                type="button"
                onClick={save}
                className="rounded-md bg-primary text-primary-foreground text-sm font-medium px-5 py-2 hover:bg-primary/80 transition-colors"
              >
                {editingIndex === -1 ? "Add" : "Save"}
              </button>
              <button
                type="button"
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
