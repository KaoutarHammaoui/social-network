import UserCard from "../user/UserCard";

export default function FollowingList({ followings }) {
    if (!followings) {
        return
    }
    return (
        /* =========================================================
           FOLLOWING LIST
           ---------------------------------------------------------
           PRESENTATION ONLY. The early `return` guard, the
           `followings.length === 0` conditional, both branches, the map with
           its `key` and props and the original `className="followings"` (note:
           the class name is plural, and is intentionally kept as-is rather than
           renamed) are all unchanged.

           WHAT CHANGED
           Identical treatment to the followers list - `followings__title` on
           the <h2> and a `.people-grid` wrapper around the cards - so the two
           lists are visually indistinguishable apart from their heading. A user
           should not have to learn two different list patterns on one page.
           ========================================================= */
        <section className="followings">
            <h2 className="followings__title">Following</h2>

            {followings.length === 0 ? (
                <p className="state-inline">Not following anyone yet.</p>
            ) : (
                <div className="people-grid">
                    {followings.map((user) => (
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
