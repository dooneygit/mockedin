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

export type SaveResult = { ok: true } | { ok: false; message: string };

export function saveStore(store: ProfileStore): SaveResult {
  if (typeof window === "undefined") return { ok: true };
  try {
    const json = JSON.stringify(store);
    if (byteSize(json) <= MAX_BYTES) {
      window.localStorage.setItem(STORAGE_KEY, json);
      return { ok: true };
    }

    const stripped = JSON.stringify({
      ...store,
      profiles: store.profiles.map((p) => ({ ...p, state: stripImages(p.state) })),
    });
    if (byteSize(stripped) > MAX_BYTES) {
      return {
        ok: false,
        message: "Your profiles are too large to save locally; changes won't persist.",
      };
    }
    window.localStorage.setItem(STORAGE_KEY, stripped);
    return {
      ok: false,
      message:
        "Uploaded images are too large to save; only text and layout were persisted.",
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
