import UserCard from "../user/UserCard";

export default function FollowersList({ followers }) {
    if (!followers) {
        return
    }
    return (
        /* =========================================================
           FOLLOWERS LIST
           ---------------------------------------------------------
           PRESENTATION ONLY. The early `return` guard, the
           `followers.length === 0` conditional, both of its branches, the map
           with its `key` and props and the original `className="followers"` are
           all unchanged.

           WHAT CHANGED
           1. `followers__title` on the existing <h2>, so the section heading
              matches every other section title in the app.
           2. A new `.people-grid` wrapper around the mapped cards. This is the
              key change: followers previously stacked one per row and pushed
              the rest of the profile far down the page. An auto-fitting grid
              (`minmax(220px, 1fr)`) shows several people at a time, collapses
              to one column on mobile, and adapts to this column's width rather
              than the viewport's.
           3. The empty message became `.state-inline` - a quiet placeholder,
              not body copy.
           ========================================================= */
        <section className="followers">
            <h2 className="followers__title">Followers</h2>

            {followers.length === 0 ? (
                <p className="state-inline">No followers yet.</p>
            ) : (
                <div className="people-grid">
                    {followers.map((user) => (
                        <UserCard
                            key={user.user_id}
                            user={user}
                        />
                    ))}
                </div>
            )}
        </section>
    )
}
