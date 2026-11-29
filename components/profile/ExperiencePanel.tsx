"use client";

import { useState } from "react";

import { EntryLogo } from "@/components/profile/EntryLogo";
import { ExperienceEditModal } from "@/components/profile/ExperienceEditModal";
import type { Entry, LogoTarget } from "@/types/profile";

const iconButtonClass =
  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg text-[var(--li-text-secondary)] hover:bg-black/5 disabled:opacity-30 disabled:hover:bg-transparent";

export function ExperiencePanel({
  entries,
  onAdd,
  onUpdate,
  onRemove,
  onMove,
  onLogoClick,
}: {
  entries: Entry[];
  onAdd: () => void;
  onUpdate: (id: string, patch: Partial<Entry>) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  onLogoClick: (target: LogoTarget) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = entries.find((e) => e.id === editingId);

  return (
    <section className="li-card p-5" aria-label="Edit experience">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Edit experience</h2>
        <button
          type="button"
          onClick={onAdd}
          className="rounded-full bg-[var(--li-blue)] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[var(--li-blue-hover)]"
        >
          + Add
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-[var(--li-text-secondary)]">
          No experience yet. Add one to get started.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--li-border)]">
          {entries.map((entry, i) => (
            <li key={entry.id} className="flex items-center gap-3 py-4">
              <button
                type="button"
                aria-label={`Change ${entry.subtitle} logo`}
                onClick={() => onLogoClick({ type: "experience", id: entry.id })}
                className="group relative h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-md"
              >
                <EntryLogo
                  src={entry.logo}
                  fallbackBg="#1f2937"
                  letter={entry.subtitle.charAt(0)}
                />
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
                  Logo
                </span>
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{entry.title}</p>
                <p className="truncate text-sm text-[var(--li-text-secondary)]">
                  {entry.subtitle}
                </p>
              </div>
              <button
                type="button"
                aria-label="Move experience up"
                disabled={i === 0}
                onClick={() => onMove(entry.id, -1)}
                className={iconButtonClass}
              >
                ↑
              </button>
              <button
                type="button"
                aria-label="Move experience down"
                disabled={i === entries.length - 1}
                onClick={() => onMove(entry.id, 1)}
                className={iconButtonClass}
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => setEditingId(entry.id)}
                className="shrink-0 rounded-full border border-[var(--li-blue)] px-3 py-1 text-sm font-semibold text-[var(--li-blue)] hover:bg-[var(--li-blue)]/10"
              >
                Edit
              </button>
              <button
                type="button"
                aria-label="Remove experience"
                onClick={() => onRemove(entry.id)}
                className={iconButtonClass}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <ExperienceEditModal
          entry={editing}
          onUpdate={(patch) => onUpdate(editing.id, patch)}
          onClose={() => setEditingId(null)}
        />
      )}
    </section>
  );
}
