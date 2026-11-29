"use client";

import { useEffect, useRef, useState } from "react";

import { PencilIcon, TrashIcon } from "@/components/profile/icons";
import type { SavedProfile } from "@/types/profile";

export function ProfileSwitcher({
  profiles,
  activeId,
  onSelect,
  onCreate,
  onRename,
  onRemove,
}: {
  profiles: SavedProfile[];
  activeId: string;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setEditingId(null);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const active = profiles.find((p) => p.id === activeId);

  return (
    <div ref={containerRef} className="relative mb-2">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold text-[var(--li-text-secondary)] hover:bg-black/5"
      >
        {active?.name ?? "Profile"}
        <span aria-hidden className="text-[10px]">
          ▼
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="li-card absolute right-0 z-40 mt-1 w-64 overflow-hidden py-1 text-sm"
        >
          {profiles.map((p) => (
            <div
              key={p.id}
              className={`flex items-center gap-1 px-2 ${
                p.id === activeId ? "bg-black/5" : ""
              }`}
            >
              {editingId === p.id ? (
                <input
                  autoFocus
                  aria-label="Profile name"
                  defaultValue={p.name}
                  onBlur={(e) => {
                    const name = e.currentTarget.value.trim();
                    if (name) onRename(p.id, name);
                    setEditingId(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.currentTarget.blur();
                    if (e.key === "Escape") setEditingId(null);
                  }}
                  className="min-w-0 flex-1 rounded-sm border border-[var(--li-border)] px-2 py-1"
                />
              ) : (
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={p.id === activeId}
                  onClick={() => {
                    onSelect(p.id);
                    setOpen(false);
                  }}
                  className="min-w-0 flex-1 truncate rounded-sm px-2 py-1.5 text-left font-semibold hover:bg-black/5"
                >
                  {p.name}
                </button>
              )}
              <button
                type="button"
                aria-label={`Rename ${p.name}`}
                onClick={() => setEditingId(p.id)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--li-text-secondary)] hover:bg-black/5"
              >
                <PencilIcon />
              </button>
              {profiles.length > 1 && (
                <button
                  type="button"
                  aria-label={`Delete ${p.name}`}
                  onClick={() => onRemove(p.id)}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--li-text-secondary)] hover:bg-black/5"
                >
                  <TrashIcon />
                </button>
              )}
            </div>
          ))}
          <hr className="my-1 border-[var(--li-border)]" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onCreate();
              setOpen(false);
            }}
            className="w-full px-4 py-1.5 text-left font-semibold text-[var(--li-blue)] hover:bg-black/5"
          >
            + New profile
          </button>
        </div>
      )}
    </div>
  );
}
