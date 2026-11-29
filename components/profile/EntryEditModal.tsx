"use client";

import { useRef } from "react";

import type { Entry } from "@/types/profile";

const fieldClass =
  "mt-1 w-full rounded-md border border-[var(--li-border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--li-blue)]/40";

export function EntryEditModal({
  entry,
  heading,
  titleLabel,
  subtitleLabel,
  onUpdate,
  onClose,
}: {
  entry: Entry;
  heading: string;
  titleLabel: string;
  subtitleLabel: string;
  onUpdate: (patch: Partial<Entry>) => void;
  onClose: () => void;
}) {
  const pressedBackdrop = useRef(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onMouseDown={(e) => { pressedBackdrop.current = e.target === e.currentTarget; }}
      onClick={(e) => { if (e.target === e.currentTarget && pressedBackdrop.current) onClose(); }}
    >
      <div className="li-card w-[560px] overflow-hidden">
        <div className="px-6 py-4">
          <h2 className="text-xl font-semibold">{heading}</h2>
        </div>
        <hr className="border-[var(--li-border)]" />
        <div className="space-y-4 px-6 py-5">
          <label className="block">
            <span className="text-sm text-[var(--li-text-secondary)]">{titleLabel}</span>
            <input
              autoFocus
              className={fieldClass}
              value={entry.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
            />
          </label>
          <label className="block">
            <span className="text-sm text-[var(--li-text-secondary)]">{subtitleLabel}</span>
            <input
              className={fieldClass}
              value={entry.subtitle}
              onChange={(e) => onUpdate({ subtitle: e.target.value })}
            />
          </label>
          <label className="block">
            <span className="text-sm text-[var(--li-text-secondary)]">Dates</span>
            <input
              className={fieldClass}
              value={entry.dateRange}
              onChange={(e) => onUpdate({ dateRange: e.target.value })}
            />
          </label>
          <label className="block">
            <span className="text-sm text-[var(--li-text-secondary)]">Description</span>
            <textarea
              rows={5}
              className={`${fieldClass} resize-y`}
              value={entry.description}
              onChange={(e) => onUpdate({ description: e.target.value })}
            />
          </label>
        </div>
        <div className="flex justify-end px-6 pb-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[var(--li-blue)] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[var(--li-blue-hover)]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
