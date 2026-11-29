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

  /** Swaps the entry with its neighbour; a move past either end is ignored. */
  function move(id: string, direction: -1 | 1) {
    setEntries((prev) => {
      const from = prev.findIndex((e) => e.id === id);
      const to = from + direction;
      if (from === -1 || to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
  }

  function reset(next: Entry[]) {
    setEntries(next);
  }

  return { entries, add, update, remove, move, reset };
}
