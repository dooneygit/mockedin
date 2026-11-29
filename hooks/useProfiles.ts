"use client";

import { useEffect, useRef, useState } from "react";

import { fitsBudget, loadStore, saveStore, type ProfileStore } from "@/lib/mockupStorage";
import type { MockupState, SavedProfile } from "@/types/profile";

/**
 * Keeps a list of saved profiles in localStorage. The active profile's state is
 * the live `state` passed in; it is written back (debounced) as the user edits,
 * and flushed immediately before switching away.
 */
export function useProfiles(
  state: MockupState,
  onHydrate: (saved: MockupState) => void,
  makeDefaultState: () => MockupState,
  onWarning?: (message: string) => void,
) {
  const [store, setStore] = useState<ProfileStore>({ activeId: "", profiles: [] });

  const hydrateRef = useRef(onHydrate);
  const defaultStateRef = useRef(makeDefaultState);
  const warnRef = useRef(onWarning);
  const stateRef = useRef(state);
  const storeRef = useRef(store);
  const skipNextSave = useRef(true);

  useEffect(() => {
    hydrateRef.current = onHydrate;
    defaultStateRef.current = makeDefaultState;
    warnRef.current = onWarning;
    stateRef.current = state;
  });

  function commit(profiles: SavedProfile[], activeId: string) {
    const next = { activeId, profiles };
    storeRef.current = next;
    setStore(next);
    const result = saveStore(next);
    if (!result.ok) warnRef.current?.(result.message);
  }

  /** Current profiles with the live state written into the active one. */
  function flushed() {
    return storeRef.current.profiles.map((p) =>
      p.id === storeRef.current.activeId ? { ...p, state: stateRef.current } : p,
    );
  }

  // Load once, after mount (keeps SSR/first render on defaults to avoid a
  // hydration mismatch).
  useEffect(() => {
    const stored = loadStore();
    const profiles = stored?.profiles ?? [
      { id: `profile-${Date.now()}`, name: "Profile 1", state: stateRef.current },
    ];
    const active =
      profiles.find((p) => p.id === stored?.activeId) ?? profiles[0];
    storeRef.current = { activeId: active.id, profiles };
    setStore(storeRef.current);
    if (stored) hydrateRef.current(active.state);
  }, []);

  // Persist edits to the active profile, debounced.
  useEffect(() => {
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }
    const timer = setTimeout(() => {
      if (!storeRef.current.activeId) return;
      commit(flushed(), storeRef.current.activeId);
    }, 400);
    return () => clearTimeout(timer);
  }, [state]);

  /**
   * Whether `next` would still fit in localStorage as the active profile's
   * state. Lets an upload be refused before it reaches React state.
   */
  function canHold(next: MockupState) {
    if (!storeRef.current.activeId) return true;
    const profiles = flushed().map((p) =>
      p.id === storeRef.current.activeId ? { ...p, state: next } : p,
    );
    return fitsBudget({ activeId: storeRef.current.activeId, profiles });
  }

  function select(id: string) {
    if (id === storeRef.current.activeId) return;
    const next = flushed();
    const target = next.find((p) => p.id === id);
    if (!target) return;
    commit(next, id);
    hydrateRef.current(target.state);
  }

  function create() {
    const used = new Set(storeRef.current.profiles.map((p) => p.name));
    let n = storeRef.current.profiles.length + 1;
    while (used.has(`Profile ${n}`)) n += 1;
    const profile: SavedProfile = {
      id: `profile-${Date.now()}`,
      name: `Profile ${n}`,
      state: defaultStateRef.current(),
    };
    commit([...flushed(), profile], profile.id);
    hydrateRef.current(profile.state);
  }

  function rename(id: string, name: string) {
    commit(
      flushed().map((p) => (p.id === id ? { ...p, name } : p)),
      storeRef.current.activeId,
    );
  }

  function remove(id: string) {
    const remaining = flushed().filter((p) => p.id !== id);
    if (remaining.length === 0) {
      const fresh: SavedProfile = {
        id: `profile-${Date.now()}`,
        name: "Profile 1",
        state: defaultStateRef.current(),
      };
      commit([fresh], fresh.id);
      hydrateRef.current(fresh.state);
      return;
    }
    if (id === storeRef.current.activeId) {
      commit(remaining, remaining[0].id);
      hydrateRef.current(remaining[0].state);
      return;
    }
    commit(remaining, storeRef.current.activeId);
  }

  return {
    profiles: store.profiles,
    activeId: store.activeId,
    canHold,
    select,
    create,
    rename,
    remove,
  };
}
