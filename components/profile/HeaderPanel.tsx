"use client";

import { ImageUpload } from "@/components/profile/ImageUpload";
import { AVATAR_BOUNDS, BANNER_BOUNDS } from "@/lib/imageResize";

const fieldClass =
  "mt-1 w-full rounded-md border border-[var(--li-border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--li-blue)]/40";

const uploadButtonClass =
  "rounded-full border border-[var(--li-text-primary)] px-4 py-1.5 text-sm font-semibold text-[var(--li-text-primary)] hover:bg-black/5";

export function HeaderPanel({
  firstName,
  lastName,
  headline,
  location,
  followers,
  connections,
  showFollowers,
  showConnections,
  about,
  onBannerChange,
  onAvatarChange,
  onFirstNameChange,
  onLastNameChange,
  onHeadlineChange,
  onLocationChange,
  onFollowersChange,
  onConnectionsChange,
  onShowFollowersChange,
  onShowConnectionsChange,
  onAboutChange,
}: {
  firstName: string;
  lastName: string;
  headline: string;
  location: string;
  followers: string;
  connections: string;
  showFollowers: boolean;
  showConnections: boolean;
  about: string;
  onBannerChange: (dataUrl: string) => void;
  onAvatarChange: (dataUrl: string) => void;
  onFirstNameChange: (v: string) => void;
  onLastNameChange: (v: string) => void;
  onHeadlineChange: (v: string) => void;
  onLocationChange: (v: string) => void;
  onFollowersChange: (v: string) => void;
  onConnectionsChange: (v: string) => void;
  onShowFollowersChange: (v: boolean) => void;
  onShowConnectionsChange: (v: boolean) => void;
  onAboutChange: (v: string) => void;
}) {
  return (
    <section className="li-card p-5" aria-label="Edit profile">
      <h2 className="mb-3 text-lg font-semibold">Edit profile</h2>

      <div className="flex items-center gap-2">
        <ImageUpload
          onChange={onBannerChange}
          bounds={BANNER_BOUNDS}
          ariaLabel="Edit banner"
          className={uploadButtonClass}
          showHint={false}
        >
          {() => "Edit banner"}
        </ImageUpload>
        <ImageUpload
          onChange={onAvatarChange}
          bounds={AVATAR_BOUNDS}
          ariaLabel="Edit photo"
          className={uploadButtonClass}
          showHint={false}
        >
          {() => "Edit photo"}
        </ImageUpload>
      </div>

      <div className="mt-4 space-y-4">
        <div className="flex gap-4">
          <label className="block flex-1">
            <span className="text-sm text-[var(--li-text-secondary)]">First name</span>
            <input
              className={fieldClass}
              value={firstName}
              onChange={(e) => onFirstNameChange(e.target.value)}
            />
          </label>
          <label className="block flex-1">
            <span className="text-sm text-[var(--li-text-secondary)]">Last name</span>
            <input
              className={fieldClass}
              value={lastName}
              onChange={(e) => onLastNameChange(e.target.value)}
            />
          </label>
        </div>
        <label className="block">
          <span className="text-sm text-[var(--li-text-secondary)]">Headline</span>
          <input
            className={fieldClass}
            value={headline}
            onChange={(e) => onHeadlineChange(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="text-sm text-[var(--li-text-secondary)]">Location</span>
          <input
            className={fieldClass}
            value={location}
            onChange={(e) => onLocationChange(e.target.value)}
          />
        </label>
        <div className="flex gap-4">
          <label className="block flex-1">
            <span className="text-sm text-[var(--li-text-secondary)]">Followers</span>
            <input
              className={fieldClass}
              value={followers}
              onChange={(e) => onFollowersChange(e.target.value)}
            />
          </label>
          <label className="block flex-1">
            <span className="text-sm text-[var(--li-text-secondary)]">Connections</span>
            <input
              className={fieldClass}
              value={connections}
              onChange={(e) => onConnectionsChange(e.target.value)}
            />
          </label>
        </div>
        {/* At least one count stays visible, matching the header card's own rule. */}
        <div className="flex gap-6 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={showFollowers}
              disabled={showFollowers && !showConnections}
              onChange={(e) => onShowFollowersChange(e.target.checked)}
            />
            Show followers
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={showConnections}
              disabled={showConnections && !showFollowers}
              onChange={(e) => onShowConnectionsChange(e.target.checked)}
            />
            Show connections
          </label>
        </div>
        <label className="block">
          <span className="text-sm text-[var(--li-text-secondary)]">About</span>
          <textarea
            rows={3}
            className={`${fieldClass} resize-y`}
            value={about}
            onChange={(e) => onAboutChange(e.target.value)}
          />
        </label>
      </div>
    </section>
  );
}
