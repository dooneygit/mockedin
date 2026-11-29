"use client";

import { EntryLogo } from "@/components/profile/EntryLogo";
import type { Entry, LogoTarget } from "@/types/profile";

const fieldClass =
  "w-full rounded-md border border-[var(--li-border)] px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--li-blue)]/40";

const iconButtonClass =
  "flex h-7 w-7 items-center justify-center rounded-full text-[var(--li-text-secondary)] hover:bg-black/5 disabled:opacity-30 disabled:hover:bg-transparent";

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
  return (
    <section className="li-card p-4" aria-label="Edit experience">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Experience</h2>
        <button
          type="button"
          onClick={onAdd}
          className="rounded-full bg-[var(--li-blue)] px-3 py-1 text-sm font-semibold text-white hover:bg-[var(--li-blue-hover)]"
        >
          + Add
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-[var(--li-text-secondary)]">
          No experience yet. Add one to get started.
        </p>
      ) : (
        <div className="space-y-3">
          {entries.map((entry, i) => (
            <div
              key={entry.id}
              className="rounded-md border border-[var(--li-border)] p-3"
            >
              <div className="mb-2 flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Change ${entry.subtitle} logo`}
                  onClick={() => onLogoClick({ type: "experience", id: entry.id })}
                  className="group relative h-8 w-8 shrink-0 cursor-pointer overflow-hidden rounded-sm"
                >
                  <EntryLogo
                    src={entry.logo}
                    fallbackBg="#1f2937"
                    letter={entry.subtitle.charAt(0)}
                    size="sm"
                  />
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                    Edit
                  </span>
                </button>
                <p className="min-w-0 flex-1 truncate text-sm font-semibold">
                  {entry.title}
                </p>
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
                  aria-label="Remove experience"
                  onClick={() => onRemove(entry.id)}
                  className={iconButtonClass}
                >
                  ×
                </button>
              </div>

              <div className="space-y-2">
                <label className="block">
                  <span className="text-xs text-[var(--li-text-secondary)]">Role</span>
                  <input
                    className={fieldClass}
                    value={entry.title}
                    onChange={(e) => onUpdate(entry.id, { title: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[var(--li-text-secondary)]">Company</span>
                  <input
                    className={fieldClass}
                    value={entry.subtitle}
                    onChange={(e) => onUpdate(entry.id, { subtitle: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[var(--li-text-secondary)]">Dates</span>
                  <input
                    className={fieldClass}
                    value={entry.dateRange}
                    onChange={(e) => onUpdate(entry.id, { dateRange: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[var(--li-text-secondary)]">Description</span>
                  <textarea
                    rows={3}
                    className={`${fieldClass} resize-y`}
                    value={entry.description}
                    onChange={(e) => onUpdate(entry.id, { description: e.target.value })}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
