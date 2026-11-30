"use client";

import { useRef, type ChangeEvent, type ReactNode } from "react";

import { resizeToDataUrl, type ImageBounds } from "@/lib/imageResize";

export function ImageUpload({
  src,
  onChange,
  children,
  className,
  ariaLabel,
  bounds,
  showHint = true,
}: {
  src?: string;
  onChange: (dataUrl: string) => void;
  children: (src: string | undefined) => ReactNode;
  className?: string;
  ariaLabel: string;
  bounds: ImageBounds;
  /** The "Click to upload" overlay; off for controls that already say what they do. */
  showHint?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    onChange(await resizeToDataUrl(file, bounds));
  }

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={() => inputRef.current?.click()}
      className={`group relative cursor-pointer overflow-hidden ${className ?? ""}`}
    >
      {children(src)}
      {showHint && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40 text-white text-xs opacity-0 transition-opacity group-hover:opacity-100">
          Click to upload
        </span>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />
    </button>
  );
}
