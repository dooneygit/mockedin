"use client";

import { EyeIcon, EyeOffIcon } from "@/components/profile/icons";
import type { CommentEntry } from "@/types/profile";

// Width is left to each field: `w-full` here would beat the inline widths
// below, since Tailwind resolves conflicting utilities by stylesheet order.
const fieldBase =
  "rounded-md border border-[var(--li-border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--li-blue)]/40";

const fieldClass = `mt-1 w-full ${fieldBase}`;

export function ActivityPanel({
  comments,
  followers,
  showActivity,
  onFollowersChange,
  onShowActivityChange,
  onAdd,
  onUpdate,
  onRemove,
}: {
  comments: CommentEntry[];
  followers: string;
  showActivity: boolean;
  onFollowersChange: (v: string) => void;
  onShowActivityChange: (v: boolean) => void;
  onAdd: () => void;
  onUpdate: (id: string, patch: Partial<CommentEntry>) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <section className="li-card p-5" aria-label="Edit activity">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Edit activity</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={!showActivity}
            onClick={() => onShowActivityChange(!showActivity)}
            className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold text-[var(--li-text-secondary)] hover:bg-black/5"
          >
            {showActivity ? <EyeIcon /> : <EyeOffIcon />}
            {showActivity ? "Hide card" : "Show card"}
          </button>
          <button
            type="button"
            onClick={onAdd}
            className="rounded-full bg-[var(--li-blue)] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[var(--li-blue-hover)]"
          >
            + Add
          </button>
        </div>
      </div>

      <label className="block">
        <span className="text-sm text-[var(--li-text-secondary)]">Followers</span>
        <input
          className={fieldClass}
          value={followers}
          onChange={(e) => onFollowersChange(e.target.value)}
        />
      </label>

      {comments.length === 0 ? (
        <p className="mt-4 text-sm text-[var(--li-text-secondary)]">
          No comments yet. Add one to get started.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-[var(--li-border)]">
          {comments.map((cmt) => (
            <li key={cmt.id} className="flex items-start gap-2 py-2">
              <input
                aria-label="When"
                placeholder="1mo"
                className={`${fieldBase} w-16 shrink-0 px-2`}
                value={cmt.when}
                onChange={(e) => onUpdate(cmt.id, { when: e.target.value })}
              />
              <textarea
                aria-label="Comment"
                placeholder="Comment"
                rows={2}
                className={`${fieldBase} min-w-0 flex-1 resize-y`}
                value={cmt.body}
                onChange={(e) => onUpdate(cmt.id, { body: e.target.value })}
              />
              <button
                type="button"
                aria-label="Remove comment"
                onClick={() => onRemove(cmt.id)}
                className="flex h-8 w-6 shrink-0 items-center justify-center rounded-full text-lg text-[var(--li-text-secondary)] hover:bg-black/5"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
