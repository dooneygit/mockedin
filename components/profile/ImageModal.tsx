"use client";

import { useRef, type ChangeEvent } from "react";

import { AVATAR_BOUNDS, BANNER_BOUNDS, resizeToDataUrl } from "@/lib/imageResize";

export function ImageModal({
  kind,
  src,
  isDefault,
  onUpload,
  onRemove,
  onClose,
}: {
  kind: "banner" | "avatar";
  src?: string;
  /** Already showing the placeholder default, so there's nothing to remove. */
  isDefault: boolean;
  onUpload: (dataUrl: string) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pressedBackdrop = useRef(false);
  const isBanner = kind === "banner";

  async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    onUpload(await resizeToDataUrl(file, isBanner ? BANNER_BOUNDS : AVATAR_BOUNDS));
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onMouseDown={(e) => { pressedBackdrop.current = e.target === e.currentTarget; }}
      onClick={(e) => { if (e.target === e.currentTarget && pressedBackdrop.current) onClose(); }}
    >
      <div className="li-card w-[640px] overflow-hidden">
        <div className="px-6 py-4">
          <h2 className="text-xl font-semibold">{isBanner ? "Banner" : "Profile photo"}</h2>
        </div>
        <hr className="border-[var(--li-border)]" />
        <div className="flex items-center justify-center px-6 py-6">
          {isBanner ? (
            <div className="w-full aspect-[4/1] overflow-hidden rounded-md">
              {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-sky-300 via-sky-400 to-blue-500" />
              )}
            </div>
          ) : src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="" className="h-60 w-60 rounded-full object-cover" />
          ) : (
            <div className="flex h-60 w-60 items-center justify-center rounded-full bg-zinc-200 text-6xl text-zinc-500">
              ?
            </div>
          )}
        </div>
        <div className="flex items-center justify-between px-6 pb-5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-full bg-[var(--li-blue)] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[var(--li-blue-hover)]"
            >
              Upload photo
            </button>
            <button
              type="button"
              onClick={onRemove}
              disabled={isDefault}
              className="rounded-full border border-[var(--li-text-primary)] px-4 py-1.5 text-sm font-semibold text-[var(--li-text-primary)] hover:bg-black/5 disabled:opacity-30 disabled:hover:bg-transparent"
            >
              Remove
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-4 py-1.5 text-sm font-semibold text-[var(--li-text-secondary)] hover:bg-black/5"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
