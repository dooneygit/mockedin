"use client";

import { useState } from "react";

import type { Entry } from "@/types/profile";

export function useEntries(defaults: Entry[]) {
  const [entries, setEntries] = useState<Entry[]>(defaults);

  function add(entry: Entry) {
    setEntries((prev) => [entry, ...prev]);
  }

  function update(id: string, patch: Partial<Entry>) {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }

  function remove(id: string) {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  /** Moves the entry to `toIndex`; an index outside the list is ignored. */
  function reorder(id: string, toIndex: number) {
    setEntries((prev) => {
      const from = prev.findIndex((e) => e.id === id);
      if (from === -1 || toIndex < 0 || toIndex >= prev.length || toIndex === from) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }

  function reset(next: Entry[]) {
    setEntries(next);
  }

  return { entries, add, update, remove, reorder, reset };
}
