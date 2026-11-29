import type { MockupState, SavedProfile } from "@/types/profile";

const STORAGE_KEY = "mockedin-profiles";
// Single-profile key used before profiles existed; migrated on first load.
const LEGACY_KEY = "linkedin-mockup-data";
// localStorage caps around 5MB; leave headroom.
const MAX_BYTES = 4_500_000;

export type ProfileStore = { activeId: string; profiles: SavedProfile[] };

// localStorage stores UTF-16, so each char is ~2 bytes.
function byteSize(str: string) {
  return str.length * 2;
}

function isDataUrl(value?: string) {
  return typeof value === "string" && value.startsWith("data:");
}

// Drop uploaded (base64) images so text/layout can still be persisted.
function stripImages(state: MockupState): MockupState {
  const dropLogo = (entry: MockupState["experience"][number]) =>
    isDataUrl(entry.logo) ? { ...entry, logo: undefined } : entry;

  return {
    ...state,
    banner: isDataUrl(state.banner) ? undefined : state.banner,
    avatar: isDataUrl(state.avatar) ? undefined : state.avatar,
    experience: state.experience.map(dropLogo),
    education: state.education.map(dropLogo),
  };
}

function listNames(names: string[]) {
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/**
 * Whether `store` fits the localStorage budget. Callers use this to reject an
 * oversized upload at the moment it happens, rather than letting saveStore
 * drop images the user never chose to lose.
 */
export function fitsBudget(store: ProfileStore): boolean {
  return byteSize(JSON.stringify(store)) <= MAX_BYTES;
}

export type SaveResult = { ok: true } | { ok: false; message: string };

export function saveStore(store: ProfileStore): SaveResult {
  if (typeof window === "undefined") return { ok: true };
  try {
    const json = JSON.stringify(store);
    if (byteSize(json) <= MAX_BYTES) {
      window.localStorage.setItem(STORAGE_KEY, json);
      return { ok: true };
    }

    // Over budget: drop images from the heaviest profiles first, one at a
    // time, so one oversized profile can't wipe the images from the others.
    const profiles = [...store.profiles];
    const order = profiles
      .map((p, i) => ({ i, size: byteSize(JSON.stringify(p)) }))
      .sort((a, b) => b.size - a.size)
      .map((p) => p.i);
    const strippedNames: string[] = [];

    for (const i of order) {
      profiles[i] = { ...profiles[i], state: stripImages(profiles[i].state) };
      strippedNames.push(profiles[i].name);
      const attempt = JSON.stringify({ ...store, profiles });
      if (byteSize(attempt) <= MAX_BYTES) {
        window.localStorage.setItem(STORAGE_KEY, attempt);
        return {
          ok: false,
          message: `Images in ${listNames(strippedNames)} are too large to save; all text and layout were still saved.`,
        };
      }
    }

    return {
      ok: false,
      message: "Your profiles are too large to save locally; changes won't persist.",
    };
  } catch {
    return { ok: false, message: "Couldn't save your profiles locally." };
  }
}

export function loadStore(): ProfileStore | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
        return null;
      }
      return parsed as ProfileStore;
    }

    const legacy = window.localStorage.getItem(LEGACY_KEY);
    if (!legacy) return null;
    const state = JSON.parse(legacy);
    if (!state || typeof state !== "object") return null;
    window.localStorage.removeItem(LEGACY_KEY);
    const store: ProfileStore = {
      activeId: "profile-1",
      profiles: [{ id: "profile-1", name: "Profile 1", state: state as MockupState }],
    };
    saveStore(store);
    return store;
  } catch {
    return null;
  }
}
