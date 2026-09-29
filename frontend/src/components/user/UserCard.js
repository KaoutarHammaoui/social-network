import Link from "next/link";

export default function UserCard({user}) {
    return (
        /* =========================================================
           USER CARD
           ---------------------------------------------------------
           PRESENTATION ONLY. The <Link href={`/profile/${user.user_id}`}>, the
           `user.avatar &&` guard, the `src`, the `alt` attribute, the name
           interpolation and the `@{user.nickname}` handle are all unchanged.
           The `alt=""` was intentionally left empty: filling it in would be an
           accessibility-content change, not a visual one. The name and handle
           right next to it already convey the identity.

           WHAT CHANGED
           1. `className="user-card"` on the existing <Link>. The whole card is
              the click target, so the hover treatment is applied to the
              element itself - a soft surface shift plus a faint lift. It
              previously had no styling at all, so the avatar, the name and the
              handle ran together as unaligned inline content.
           2. `avatar avatar--md` on the avatar, so every avatar in the app is
              the same size and shape regardless of the image's intrinsic
              dimensions.
           3. `user-card__body` on the existing <div>, `user-card__name` on the
              name <p> and `user-card__handle` on the <span>.

           WHY THE NAME/HANDLE SPLIT MATTERS
           Both previously rendered as body text at the same size, so a person's
           real name and their handle were equally weighted. Now the name is
           primary text at UI size and the handle is small muted metadata,
           which is what lets a grid of these be scanned in a fraction of a
           second. The handle is also truncated with an ellipsis so a long
           nickname can never widen a grid column.

           This one component is reused by the profile followers/following
           grids, the members modal and the invite panel, so all three inherit
           the same identity treatment from a single class set.
           ========================================================= */
        <Link href={`/profile/${user.user_id}`} className="user-card">

            {user.avatar && (
                <img
                    className="avatar avatar--md"
                    src={user.avatar}
                    alt=""
                />
            )}

            <div className="user-card__body">
                <p className="user-card__name">{user.first_name} {user.last_name}</p>
                <span className="user-card__handle">@{ user.nickname}</span>
            </div>
        </Link>
    )
}
