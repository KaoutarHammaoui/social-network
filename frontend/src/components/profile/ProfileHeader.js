import FollowButton from "./FollowButton";

export default function ProfileHeader({profile}) {
    /* =========================================================
       PROFILE HEADER
       ---------------------------------------------------------
       PRESENTATION ONLY. The `profile.avatar &&` guard, the `src` / `alt`
       values, the name interpolation, the `profile.nickname &&` conditional and
       `<FollowButton profile={profile} />` with its props are all unchanged.

       WHAT CHANGED
       1. `avatar--profile` on the avatar image. Previously it rendered at its
          intrinsic size with no shape, so the profile page had no visual
          anchor at all. It is now a 104px circle with a thin brand-tinted ring
          - the ONE place on this page where a colour wraps an image, which is
          what makes the identity block the focal point without painting the
          whole header.
       2. `profile-header__identity` on the existing <div>. The class keeps the
          name block flexible so it can grow next to the actions.
       3. `profile-header__name` and `profile-header__handle` on the existing
          <h1> / <p>. The name is the strongest text on the page; the handle is
          teal, because a nickname is an identity marker rather than body copy,
          and teal is the accent reserved for such markers.
       4. A new `.profile-header__actions` wrapper around <FollowButton />. This
          purely positional wrapper is what aligns the follow / edit controls to
          the trailing edge on desktop and drops them to a full-width row on
          mobile. It has no props and no handlers.

       Note: the soft navy-tinted band behind the avatar is drawn by a
       `::before` pseudo-element on `.profile-header`, so it sits *behind* the
       content (z-index) and never tints the text.
       ========================================================= */
    return (
        <section className="profile-header">
            {profile.avatar && (
                <img
                    className="avatar avatar--profile"
                    src={profile.avatar}
                    alt={`${profile.first_name}'s avatar`}
                />
            )}
            <div className="profile-header__identity">
                <h1 className="profile-header__name">{profile.first_name} {profile.last_name}</h1>
                {profile.nickname && (
                    <p className="profile-header__handle">@{profile.nickname }</p>
                )}
            </div>

            {/* PRESENTATION-ONLY WRAPPER: aligns the follow / edit controls
                without touching the FollowButton component or its behaviour. */}
            <div className="profile-header__actions">
                <FollowButton profile={profile}/>
            </div>
        </section>
    )
}
