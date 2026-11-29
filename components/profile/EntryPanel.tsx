"use client";

import { useState } from "react";

import { EntryLogo } from "@/components/profile/EntryLogo";
import { GripIcon, PencilIcon } from "@/components/profile/icons";
import { EntryEditModal } from "@/components/profile/EntryEditModal";
import type { Entry, LogoTarget } from "@/types/profile";

const iconButtonClass =
  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg text-[var(--li-text-secondary)] hover:bg-black/5 disabled:opacity-30 disabled:hover:bg-transparent";

export function EntryPanel({
  entries,
  heading,
  emptyText,
  fallbackBg,
  logoNameField,
  titleLabel,
  subtitleLabel,
  targetType,
  onAdd,
  onUpdate,
  onRemove,
  onReorder,
  onLogoClick,
}: {
  entries: Entry[];
  heading: string;
  emptyText: string;
  fallbackBg: string;
  /** Field whose value names the logo — `subtitle` (company) for experience, `title` (school) for education. */
  logoNameField: "title" | "subtitle";
  titleLabel: string;
  subtitleLabel: string;
  targetType: LogoTarget["type"];
  onAdd: () => void;
  onUpdate: (id: string, patch: Partial<Entry>) => void;
  onRemove: (id: string) => void;
  onReorder: (id: string, toIndex: number) => void;
  onLogoClick: (target: LogoTarget) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const editing = entries.find((e) => e.id === editingId);

  function handleDrop(toIndex: number) {
    if (dragId) onReorder(dragId, toIndex);
    setDragId(null);
    setOverId(null);
  }

  return (
    <section className="li-card p-5" aria-label={heading}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{heading}</h2>
        <button
          type="button"
          onClick={onAdd}
          className="rounded-full bg-[var(--li-blue)] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[var(--li-blue-hover)]"
        >
          + Add
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-[var(--li-text-secondary)]">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-[var(--li-border)]">
          {entries.map((entry, i) => (
            <li
              key={entry.id}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.effectAllowed = "move";
                setDragId(entry.id);
              }}
              onDragEnd={() => {
                setDragId(null);
                setOverId(null);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                setOverId(entry.id);
              }}
              onDragLeave={() => setOverId((id) => (id === entry.id ? null : id))}
              onDrop={(e) => {
                e.preventDefault();
                handleDrop(i);
              }}
              className={`flex cursor-grab items-center gap-3 py-4 ${
                dragId === entry.id ? "opacity-40" : ""
              } ${
                overId === entry.id && dragId !== entry.id
                  ? "bg-[var(--li-blue)]/10"
                  : ""
              }`}
            >
              <span
                aria-hidden
                className="shrink-0 text-[var(--li-text-secondary)]"
              >
                <GripIcon />
              </span>
              <button
                type="button"
                aria-label={`Change ${entry[logoNameField]} logo`}
                onClick={() => onLogoClick({ type: targetType, id: entry.id })}
                className="group relative h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-md"
              >
                <EntryLogo
                  src={entry.logo}
                  fallbackBg={fallbackBg}
                  letter={entry[logoNameField].charAt(0)}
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
                aria-label={heading}
                onClick={() => setEditingId(entry.id)}
                className={iconButtonClass}
              >
                <PencilIcon />
              </button>
              <button
                type="button"
                aria-label={`Remove ${targetType}`}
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
        <EntryEditModal
          entry={editing}
          heading={heading}
          titleLabel={titleLabel}
          subtitleLabel={subtitleLabel}
          onUpdate={(patch) => onUpdate(editing.id, patch)}
          onClose={() => setEditingId(null)}
        />
      )}
    </section>
  );
}
