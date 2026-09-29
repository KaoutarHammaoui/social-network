import { getFullImageUrl } from "@/lib/api/client/api";

export default function CommentCard({ comment }) {
    /* =========================================================
       COMMENT CARD
       ---------------------------------------------------------
       PRESENTATION ONLY. `getFullImageUrl`, the `comment.avatarPath &&` and
       `comment.imagePath &&` guards, both `src` / `alt` values, the name
       interpolation, the `comment.username &&` conditional, the content
       paragraph, the `toLocaleString()` timestamp and the original
       `comment-card` class are all unchanged.

       WHAT CHANGED
       1. `comment-card__header` on the existing <header> - a flex row with a
          small avatar, so author identity is scannable without reading.
       2. `avatar avatar--sm` on the avatar image. The class is only
          presentation; the `src` is untouched. The original also had no size
          control, so avatars rendered at their intrinsic (unpredictable) size.
       3. `comment-card__name` / `comment-card__handle` on the two <p>s
          inside the identity <div>. Name = primary text at body size; handle
          = small muted metadata. Previously both rendered at the same size and
          weight, so the author and their handle were indistinguishable.
       4. `comment-card__body` on the content paragraph and
          `comment-card__media` on the attachment image.
       5. `comment-card__time` on the timestamp - the quietest element in the
          card, at the smallest size with tabular numerals so a column of
          timestamps aligns.

       WHY THE RECESSED TREATMENT
       A left rule plus a sunken background is the cheapest, clearest way to say
       "this belongs to the thing above it". It costs no colour and keeps the
       visual hierarchy pointing at the post.
       ========================================================= */
    return (
        <article className="comment-card">
            <header className="comment-card__header">
                {comment.avatarPath && (
                    <img
                        className="avatar avatar--sm"
                        src={comment.avatarPath}
                        alt={`${comment.firstName} ${comment.lastName}`}
                    />
                )}

                <div className="comment-card__identity">
                    <p className="comment-card__name">
                        {comment.firstName} {comment.lastName}
                    </p>
                    {comment.username && <p className="comment-card__handle">@{comment.username}</p>}
                </div>
            </header>

            <p className="comment-card__body">{comment.content}</p>

            {comment.imagePath && (
                <img
                    className="comment-card__media"
                    src={getFullImageUrl(comment.imagePath)}
                    alt="Comment attachment"
                />
            )}

            <p className="comment-card__time">
                {new Date(comment.createdAt * 1000).toLocaleString()}
            </p>
        </article>
    )
}
