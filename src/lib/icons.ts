import * as LucideIcons from "lucide-react";
import { Code2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";

/** Resolves an admin-entered lucide icon name to a real component, with a safe fallback. */
export function resolveIcon(name: string | null | undefined): LucideIcon {
  if (!name) return Code2;
  const icons = LucideIcons as unknown as Record<string, LucideIcon>;
  return icons[name] ?? Code2;
}
