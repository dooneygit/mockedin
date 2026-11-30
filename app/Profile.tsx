"use client";

import { useState } from "react";

import { ActivityPanel } from "@/components/profile/ActivityPanel";
import { EditableText } from "@/components/profile/EditableText";
import { EntryList } from "@/components/profile/EntryList";
import { EntryLogo } from "@/components/profile/EntryLogo";
import { EntryPanel } from "@/components/profile/EntryPanel";
import { HeaderPanel } from "@/components/profile/HeaderPanel";
import { EyeIcon, EyeOffIcon, TrashIcon } from "@/components/profile/icons";
import { ImageModal } from "@/components/profile/ImageModal";
import { Logo } from "@/components/profile/Logo";
import { LogoModal } from "@/components/profile/LogoModal";
import { ProfileSwitcher } from "@/components/profile/ProfileSwitcher";
import { SectionCard } from "@/components/profile/SectionCard";
import { useEntries } from "@/hooks/useEntries";
import { logoDevImageUrl, type LogoResult } from "@/hooks/useLogoSearch";
import { useProfiles } from "@/hooks/useProfiles";
import type { CommentEntry, Entry, LogoTarget, MockupState } from "@/types/profile";

const defaultExperience: Entry[] = [
  {
    id: "exp-1",
    subtitle: "Company",
    title: "Role",
    dateRange: "Start - End",
    description: "Description",
    logo: "/images/default-logo.webp",
  }
];

const defaultEducation: Entry[] = [
  {
    id: "edu-1",
    title: "School",
    subtitle: "Field of study",
    dateRange: "Start - End",
    description: "Description",
    logo: "/images/default-logo.webp",
  }
];

const defaultComments: CommentEntry[] = [
  {
    id: "cmt-1",
    when: "1mo",
    body: "Comment",
  },
];

// Only uploaded (base64) images take up meaningful space; logo.dev results and
// the built-in defaults are just URLs, so removing those wouldn't free anything.
const NO_ROOM_WARNING =
  "No room left to save this image, so it wasn't added. " +
  "Remove some uploaded images from this or another profile to free up space.";

const defaults = {
  banner: "/images/default-banner.webp" as string | undefined,
  avatar: undefined as string | undefined,
  firstName: "First",
  lastName: "Last",
  headline: "Headline",
  location: "Country",
  connections: "0",
  followers: "0",
  showFollowers: true,
  showConnections: true,
  about: "About",
  showActivity: true,
};

function defaultMockupState(): MockupState {
  return {
    ...defaults,
    experience: defaultExperience,
    education: defaultEducation,
    comments: defaultComments,
  };
}

export default function Profile() {
  const [banner, setBanner] = useState<string | undefined>(defaults.banner);
  const [avatar, setAvatar] = useState<string | undefined>(defaults.avatar);

  const [firstName, setFirstName] = useState(defaults.firstName);
  const [lastName, setLastName] = useState(defaults.lastName);
  const [headline, setHeadline] = useState(defaults.headline);
  const [location, setLocation] = useState(defaults.location);
  const [connections, setConnections] = useState(defaults.connections);
  const [followers, setFollowers] = useState(defaults.followers);
  const [showFollowers, setShowFollowers] = useState(defaults.showFollowers);
  const [showConnections, setShowConnections] = useState(defaults.showConnections);

  const [about, setAbout] = useState(defaults.about);
  const [showActivity, setShowActivity] = useState(defaults.showActivity);

  const {
    entries: experience,
    add: addExperienceEntry,
    update: updateExperience,
    remove: removeExperience,
    reorder: reorderExperience,
    reset: resetExperience,
  } = useEntries(defaultExperience);
  const {
    entries: education,
    add: addEducationEntry,
    update: updateEducation,
    remove: removeEducation,
    reorder: reorderEducation,
    reset: resetEducation,
  } = useEntries(defaultEducation);
  const [comments, setComments] =
    useState<CommentEntry[]>(defaultComments);

  const [logoModal, setLogoModal] = useState<LogoTarget | null>(null);
  const [imageModal, setImageModal] = useState<"banner" | "avatar" | null>(null);
  const [showControls, setShowControls] = useState(true);
  const [warning, setWarning] = useState<string | null>(null);

  const mockupState: MockupState = {
    banner,
    avatar,
    firstName,
    lastName,
    headline,
    location,
    connections,
    followers,
    showFollowers,
    showConnections,
    about,
    showActivity,
    experience,
    education,
    comments,
  };

  function applyState(s: MockupState) {
    setBanner(s.banner);
    setAvatar(s.avatar);
    setFirstName(s.firstName);
    setLastName(s.lastName);
    setHeadline(s.headline);
    setLocation(s.location);
    setConnections(s.connections);
    setFollowers(s.followers);
    setShowFollowers(s.showFollowers);
    setShowConnections(s.showConnections);
    setAbout(s.about);
    // Profiles saved before this flag existed have no value; they keep the card.
    setShowActivity(s.showActivity ?? true);
    resetExperience(s.experience);
    resetEducation(s.education);
    setComments(s.comments);
  }

  const {
    profiles,
    activeId,
    canHold,
    select: selectProfile,
    create: createProfile,
    rename: renameProfile,
    remove: removeProfile,
  } = useProfiles(mockupState, applyState, defaultMockupState, setWarning);

  function resetMockup() {
    applyState(defaultMockupState());
    setWarning(null);
  }

  const currentCompany = experience?.[0] ?? null;
  const currentSchool = education?.[0] ?? null;

  const logoModalSrc = logoModal
    ? logoModal.type === "experience"
      ? experience.find((e) => e.id === logoModal.id)?.logo
      : education.find((e) => e.id === logoModal.id)?.logo
    : undefined;

  function addExperience() {
    addExperienceEntry({
      id: `exp-${Date.now()}`,
      subtitle: "Company",
      title: "Role",
      dateRange: "Start - End",
      description: "Description",
      logo: "/images/default-logo.webp",
    });
  }

  function addEducation() {
    addEducationEntry({
      id: `edu-${Date.now()}`,
      title: "School",
      subtitle: "Field of study",
      dateRange: "Start - End",
      description: "Description",
      logo: "/images/default-logo.webp",
    });
  }

  function addComment() {
    setComments((prev) => [
      {
        id: `cmt-${Date.now()}`,
        when: "1mo",
        body: "Comment",
      },
      ...prev,
    ]);
  }

  function updateComment(id: string, patch: Partial<CommentEntry>) {
    setComments((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    );
  }

  function removeComment(id: string) {
    setComments((prev) => prev.filter((c) => c.id !== id));
  }

  function openLogoModal(target: LogoTarget) {
    setLogoModal(target);
  }

  /**
   * Uploads are refused outright when they'd push the profile over the
   * localStorage budget, so the image is never shown as saved when it isn't.
   */
  function uploadImage(next: MockupState, apply: () => void) {
    if (!canHold(next)) {
      setWarning(NO_ROOM_WARNING);
      return;
    }
    apply();
    setWarning(null);
  }

  function uploadBanner(banner: string) {
    uploadImage({ ...mockupState, banner }, () => setBanner(banner));
  }

  function uploadAvatar(avatar: string) {
    uploadImage({ ...mockupState, avatar }, () => setAvatar(avatar));
  }

  /** Removing drops back to the placeholder default the profile starts with. */
  function removeBanner() {
    setBanner(defaults.banner);
    setWarning(null);
  }

  function removeAvatar() {
    setAvatar(defaults.avatar);
    setWarning(null);
  }

  function handleLogoModalUpload(logo: string) {
    if (!logoModal) return;
    const { type, id } = logoModal;
    const withLogo = (entries: Entry[]) =>
      entries.map((e) => (e.id === id ? { ...e, logo } : e));

    if (type === "experience") {
      uploadImage({ ...mockupState, experience: withLogo(experience) }, () =>
        updateExperience(id, { logo }),
      );
    } else {
      uploadImage({ ...mockupState, education: withLogo(education) }, () =>
        updateEducation(id, { logo }),
      );
    }
  }

  function applyLogoResult(result: LogoResult) {
    if (!logoModal) return;
    const logo = logoDevImageUrl(result.domain, 200);

    if (logoModal.type === "experience") {
      updateExperience(logoModal.id, { logo, subtitle: result.name});
    } else {
      updateEducation(logoModal.id, {logo, title: result.name});
    }

    setLogoModal(null);
  }

  const toggleButton = (
    <button
      type="button"
      aria-pressed={!showControls}
      onClick={() => setShowControls((v) => !v)}
      className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold text-[var(--li-text-secondary)] hover:bg-black/5"
    >
      {showControls ? <EyeIcon /> : <EyeOffIcon />}
      Toggle customization
    </button>
  );

  return (
    // The panel's reserved space stays even when it's hidden, so toggling
    // customization doesn't change the profile column's width.
    <div className="mx-auto w-full max-w-7xl px-4 py-6 lg:pr-[532px]">
      <main className="w-full max-w-4xl space-y-2">
        <div className="flex items-center justify-between">
          <Logo />
          {!showControls && toggleButton}
        </div>

        {warning && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-md border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900"
          >
            <span>{warning}</span>
            <button
              type="button"
              aria-label="Dismiss warning"
              onClick={() => setWarning(null)}
              className="shrink-0 font-semibold hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Profile header card */}
        <section className="li-card overflow-hidden">
          <button
            type="button"
            aria-label="Edit banner image"
            onClick={() => setImageModal("banner")}
            className="group relative block w-full aspect-[4/1] cursor-pointer overflow-hidden"
          >
            {banner ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={banner} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-sky-300 via-sky-400 to-blue-500" />
            )}
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40 text-white text-xs opacity-0 transition-opacity group-hover:opacity-100">
              Click to edit
            </span>
          </button>

          <div className="px-6 pb-5 relative">
            <button
              type="button"
              aria-label="Edit profile picture"
              onClick={() => setImageModal("avatar")}
              // `relative`, not `absolute`: the avatar stays in flow and is
              // nudged up over the banner, which is what the row below's
              // negative margin is measured against.
              className="group relative -top-[96px] left-1 h-[164px] w-[164px] cursor-pointer overflow-hidden rounded-full border-4 border-white bg-white"
            >
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatar}
                  alt=""
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <div className="h-full w-full rounded-full bg-zinc-200 flex items-center justify-center text-4xl text-zinc-500">
                  ?
                </div>
              )}
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40 text-white text-xs opacity-0 transition-opacity group-hover:opacity-100">
                Click to edit
              </span>
            </button>

            <div className="flex justify-between gap-6 mt-[-67]">
              <div className="min-w-0 flex-1">
                <h1 className="text-2xl font-semibold leading-tight">
                  <EditableText
                    ariaLabel="First name"
                    value={firstName}
                    fallback="First"
                    onChange={setFirstName}
                  />{" "}
                  <EditableText
                    ariaLabel="Last name"
                    value={lastName}
                    fallback="Last"
                    onChange={setLastName}
                  />
                </h1>
                <p className="mt-1 text-base text-[var(--li-text-primary)]">
                  <EditableText
                    ariaLabel="Headline"
                    value={headline}
                    fallback="Headline"
                    onChange={setHeadline}
                  />
                </p>
                <p className="mt-1 text-sm text-[var(--li-text-secondary)]">
                  <EditableText
                    ariaLabel="Location"
                    value={location}
                    fallback="Country"
                    onChange={setLocation}
                  />
                  <span className="mx-1">·</span>
                  <a
                    href="#"
                    className="text-[var(--li-blue)] font-semibold hover:underline"
                    onClick={(e) => e.preventDefault()}
                  >
                    Contact info
                  </a>
                </p>
                <div className="flex mt-1 items-baseline gap-3">
                  <div className="text-sm text-[var(--li-text-secondary)] whitespace-nowrap">
                    {showFollowers && (
                      <>
                        <EditableText
                          ariaLabel="Follower count"
                          value={followers}
                          fallback="0"
                          onChange={setFollowers}
                          className="text-[var(--li-text-secondary)]"
                        />{" "}
                        followers
                      </>
                    )}
                    {showFollowers && showConnections && <span className="mx-1">·</span>}
                    {showConnections && (
                      <>
                        <EditableText
                          ariaLabel="Connection count"
                          value={connections}
                          fallback="0"
                          onChange={setConnections}
                          className="font-semibold text-[var(--li-text-secondary)]"
                        />{" "}
                        connections
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex gap-2 flex-wrap">
                  <button className="rounded-full bg-[var(--li-blue)] hover:bg-[var(--li-blue-hover)] text-white font-semibold text-sm px-4 py-1.5">
                    + Connect
                  </button>
                  <button className="rounded-full border border-[var(--li-blue)] text-[var(--li-blue)] font-semibold text-sm px-4 py-1.5 hover:bg-[var(--li-blue)]/10">
                    Message
                  </button>
                  <button className="rounded-full border border-[var(--li-text-primary)] text-[var(--li-text-primary)] font-semibold text-sm px-4 py-1.5 hover:bg-black/5">
                    More
                  </button>
                </div>
              </div>

              <div className="hidden sm:flex w-[260px] shrink-0 flex-col gap-2 items-start text-sm">
                {currentCompany && (
                  <div className="flex items-center gap-2 w-full">
                    <button
                      type="button"
                      aria-label={`View ${currentCompany.subtitle} logo`}
                      className="group relative h-8 w-8 shrink-0 cursor-pointer overflow-hidden rounded-sm"
                    >
                      <EntryLogo
                        src={currentCompany.logo}
                        fallbackBg="#1f2937"
                        letter={currentCompany.subtitle.charAt(0)}
                        size="sm"
                      />
                    </button>
                    <span className="font-semibold min-w-0 break-words">
                      {currentCompany.subtitle}
                    </span>
                  </div>
                )}
                {currentSchool && (
                  <div className="flex items-center gap-2 w-full">
                    <button
                      type="button"
                      aria-label={`View ${currentSchool.title} logo`}
                      className="group relative h-8 w-8 shrink-0 cursor-pointer overflow-hidden rounded-sm"
                    >
                      <EntryLogo
                        src={currentSchool.logo}
                        fallbackBg="#facc15"
                        letter={currentSchool.title.charAt(0)}
                        size="sm"
                      />
                    </button>
                    <span className="font-semibold min-w-0 break-words">{currentSchool.title}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* About */}
        <section className="li-card p-6">
          <h2 className="text-xl font-semibold mb-2">About</h2>
          <p className="text-sm text-[var(--li-text-secondary)]">
            <EditableText
              ariaLabel="About"
              value={about}
              fallback="About"
              onChange={setAbout}
            />
          </p>
        </section>

        {/* Activity */}
        {showActivity && (
          <section className="li-card p-6 flex flex-col">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Activity</h2>
              <div className="flex items-center gap-2">
                {showControls && (
                  <button
                    type="button"
                    aria-label="Add comment"
                    onClick={addComment}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-2xl text-[var(--li-text-primary)] hover:bg-black/5"
                  >
                    +
                  </button>
                )}
                <button
                  type="button"
                  className="rounded-full border border-[var(--li-blue)] text-[var(--li-blue)] font-semibold text-sm px-4 py-1 hover:bg-[var(--li-blue)]/10"
                >
                  + Follow
                </button>
              </div>
            </div>
            <p className="mt-1 text-sm text-[var(--li-text-secondary)]">
              <EditableText
                ariaLabel="Follower count"
                value={followers}
                fallback="0"
                onChange={setFollowers}
              />{" "}
              followers
            </p>
            {comments.length === 0 ? (
              <>
                <h2 className="text-xl font-semibold">{firstName} has not made recent posts</h2>
                <p className="mb-4 text-sm">
                  Recent posts {firstName} shares will be displayed here.
                </p>
              </>
            ) : (
              <div className="mt-5 space-y-5">
                {comments.map((cmt, i) => (
                  <div key={cmt.id}>
                    {i > 0 && (
                      <hr style={{ border: "none", borderTop: "1px solid #e9e5df" }} className="mb-6" />
                    )}
                    <div className="flex gap-3 mb-6">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs">
                          <span className="font-semibold text-[var(--li-semibold)]">{firstName} {lastName}</span>
                          <span className="text-[var(--li-text-secondary)]">{" commented on a post • "}</span>
                          <EditableText
                            ariaLabel="When"
                            className="text-[var(--li-text-secondary)]"
                            value={cmt.when}
                            fallback="1mo"
                            onChange={(v) => updateComment(cmt.id, { when: v })}
                          />
                        </p>
                        <p className="text-sm mt-2">
                          <EditableText
                            ariaLabel="Comment body"
                            value={cmt.body}
                            fallback="Comment"
                            onChange={(v) => updateComment(cmt.id, { body: v })}
                            multiline
                          />
                        </p>
                      </div>
                      {showControls && (
                        <button
                          type="button"
                          aria-label="Remove comment"
                          onClick={() => removeComment(cmt.id)}
                          className="flex h-8 w-8 shrink-0 self-center items-center justify-center rounded-full text-2xl text-[var(--li-text-primary)] hover:bg-black/5"
                        >
                          −
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button className="-mx-6 -mb-6 border-t border-[var(--li-border)] py-3 text-center text-sm font-semibold text-[var(--li-text-secondary)] hover:bg-black/5 rounded-b-lg">
              Show all →
            </button>
          </section>
        )}

        {/* Experience — edited from the fixed editor panel */}
        <SectionCard title="Experience" onAdd={addExperience} showControls={false}>
          <EntryList
            entries={experience}
            fallbackBg="#1f2937"
            logoNameField="subtitle"
            titleLabel="Role"
            subtitleLabel="Company"
            removeLabel="Remove experience"
            targetType="experience"
            showControls={false}
            readOnly
            onLogoClick={openLogoModal}
            onUpdate={updateExperience}
            onRemove={removeExperience}
          />
        </SectionCard>

        {/* Education — edited from the fixed editor panel */}
        <SectionCard title="Education" onAdd={addEducation} showControls={false}>
          <EntryList
            entries={education}
            fallbackBg="#facc15"
            logoNameField="title"
            titleLabel="School"
            subtitleLabel="Field of study"
            removeLabel="Remove education"
            targetType="education"
            showControls={false}
            readOnly
            onLogoClick={openLogoModal}
            onUpdate={updateEducation}
            onRemove={removeEducation}
          />
        </SectionCard>
      </main>

      {/* Editor panel — pinned to the viewport, so scrolling doesn't move it. */}
      {showControls && (
        <aside
          aria-label="Editor panel"
          // Pinned just right of the profile column, offset down from the top.
          className="mt-4 w-full space-y-2 lg:fixed lg:top-18 lg:right-[max(8px,calc(50%-648px))] lg:bottom-6 lg:mt-0 lg:w-[500px] lg:overflow-y-auto lg:overscroll-contain"
        >
          <div className="flex items-center justify-end gap-2">
            {toggleButton}
            <button
              type="button"
              onClick={resetMockup}
              className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold text-[var(--li-text-secondary)] hover:bg-black/5"
            >
              <TrashIcon />
              Reset
            </button>
          </div>
          <ProfileSwitcher
            profiles={profiles}
            activeId={activeId}
            onSelect={selectProfile}
            onCreate={createProfile}
            onRename={renameProfile}
            onRemove={removeProfile}
          />
          <HeaderPanel
            firstName={firstName}
            lastName={lastName}
            headline={headline}
            location={location}
            followers={followers}
            connections={connections}
            showFollowers={showFollowers}
            showConnections={showConnections}
            about={about}
            onEditBanner={() => setImageModal("banner")}
            onEditAvatar={() => setImageModal("avatar")}
            onFirstNameChange={setFirstName}
            onLastNameChange={setLastName}
            onHeadlineChange={setHeadline}
            onLocationChange={setLocation}
            onFollowersChange={setFollowers}
            onConnectionsChange={setConnections}
            onShowFollowersChange={setShowFollowers}
            onShowConnectionsChange={setShowConnections}
            onAboutChange={setAbout}
          />
          <ActivityPanel
            comments={comments}
            followers={followers}
            showActivity={showActivity}
            onFollowersChange={setFollowers}
            onShowActivityChange={setShowActivity}
            onAdd={addComment}
            onUpdate={updateComment}
            onRemove={removeComment}
          />
          <EntryPanel
            entries={experience}
            heading="Edit experience"
            emptyText="No experience yet. Add one to get started."
            fallbackBg="#1f2937"
            logoNameField="subtitle"
            titleLabel="Role"
            subtitleLabel="Company"
            targetType="experience"
            onAdd={addExperience}
            onUpdate={updateExperience}
            onRemove={removeExperience}
            onReorder={reorderExperience}
            onLogoClick={openLogoModal}
          />
          <EntryPanel
            entries={education}
            heading="Edit education"
            emptyText="No education yet. Add one to get started."
            fallbackBg="#facc15"
            logoNameField="title"
            titleLabel="School"
            subtitleLabel="Field of study"
            targetType="education"
            onAdd={addEducation}
            onUpdate={updateEducation}
            onRemove={removeEducation}
            onReorder={reorderEducation}
            onLogoClick={openLogoModal}
          />
        </aside>
      )}

      {imageModal === "banner" && (
        <ImageModal
          kind="banner"
          src={banner}
          isDefault={banner === defaults.banner}
          onUpload={uploadBanner}
          onRemove={removeBanner}
          onClose={() => setImageModal(null)}
        />
      )}

      {imageModal === "avatar" && (
        <ImageModal
          kind="avatar"
          src={avatar}
          isDefault={avatar === defaults.avatar}
          onUpload={uploadAvatar}
          onRemove={removeAvatar}
          onClose={() => setImageModal(null)}
        />
      )}

      {logoModal && (
        <LogoModal
          target={logoModal}
          src={logoModalSrc}
          onClose={() => setLogoModal(null)}
          onUpload={handleLogoModalUpload}
          onApply={applyLogoResult}
        />
      )}
    </div>
  );
}
