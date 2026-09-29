export default function ProfileInfo({ profile }) {
    /* =========================================================
       PROFILE INFORMATION
       ---------------------------------------------------------
       PRESENTATION ONLY. The `profile.about_me || "No bio available."` fallback,
       the `profile.gender &&` and `profile.email &&` conditionals, the label
       texts ("Gender", "Email") and both values are unchanged. The original
       `className="profile-info"` is kept.

       WHAT CHANGED
       1. `profile-info__title` on the existing <h2>.
       2. `profile-info__bio` on the existing <p>. The bio is the reason a user
          opens an "About" section, so it gets the body reading size, secondary
          text colour and a comfortable measure - previously it rendered at the
          same size as the section heading.
       3. A new `.profile-info__rows` wrapper around the two conditional
          <div>s, and `profile-info__row` / `profile-info__key` /
          `profile-info__value` on those <div>s and their <span>s.

       WHY THE KEY/VALUE RESTRUCTURE
       The two facts previously rendered as two adjacent pairs of identical
       `<span>`s, so there was no visual way to tell a field label from its
       value. Giving the label an uppercase, small, muted treatment and the
           value a normal-weight dark treatment turns them into scannable
               key/value tiles. A wrapper was needed so the two rows can sit in
                   a two-up grid that wraps to one column on narrow screens.
       ========================================================= */
    return (
        <section className="profile-info">
            <h2 className="profile-info__title">About</h2>

            <p className="profile-info__bio">{profile.about_me || "No bio available."}</p>

            <div className="profile-info__rows">
                {profile.gender && (
                    <div className="profile-info__row">
                        <span className="profile-info__key">Gender</span>
                        <span className="profile-info__value">{profile.gender}</span>
                    </div>
                )}
                {profile.email && (
                    <div className="profile-info__row">
                        <span className="profile-info__key">Email</span>
                        <span className="profile-info__value">{profile.email}</span>
                    </div>
                )}
            </div>
        </section>
    )
}
