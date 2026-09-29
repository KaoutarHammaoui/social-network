export default function ProfileStats({ profile }) {
    /* =========================================================
       PROFILE STATS
       ---------------------------------------------------------
       PRESENTATION ONLY. The two early `return` guards, the
       `profile.followers.length` / `profile.followings.length` reads, both
       conditionals and both single-stat branches are all EXACTLY as they were
       - including the fact that only the full version shows both figures.
       The original `className="profile-stats"` is kept on all three branches.

       WHAT CHANGED
       `stat` was added to the existing inner <div>s and `stat__value` /
       `stat__label` to the existing <strong> / <span> pairs.

       WHY THE INNER CLASSES MATTER
       Previously the number and its caption both rendered at body size and
       default weight, so "12 Followers" read as a sentence rather than as a
       figure. Now it is a proper figure/caption pair: a large bold tabular
       number (the primary data point) and a small uppercase muted label. The
       stat tiles are flex rows on a shared baseline, so the label lines up
       under every value across the row.
       ========================================================= */
    if (!profile.followers && !profile.followings) {
        return
    }

    if (!profile.followings) {
        return (
            <section className="profile-stats">
            <div className="stat">
                <strong className="stat__value">{profile.followers.length}</strong>
                <span className="stat__label">Followers</span>
            </div>
        </section>
        )
    }
    if (!profile.followers) {
        return (
            <section className="profile-stats">
            <div className="stat">
                <strong className="stat__value">{profile.followings.length}</strong>
                <span className="stat__label">Following</span>
            </div>
        </section>
        )
    }
    return (
        <section className="profile-stats">
            <div className="stat">
                <strong className="stat__value">{profile.followers.length}</strong>
                <span className="stat__label">Followers</span>
            </div>
            <div className="stat">
                <strong className="stat__value">{profile.followings.length}</strong>
                <span className="stat__label">Following</span>
            </div>
        </section>
    )
}
