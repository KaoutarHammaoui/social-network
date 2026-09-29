"use client";

import { useState } from "react";
import CommentList from "./GroupCommentList";
import { getFullImageUrl } from "@/lib/api/client/api";

export default function PostCard({ groupId, post }) {
    const [showComments, setShowComments] = useState(false)

    /* =========================================================
       POST CARD
       ---------------------------------------------------------
       PRESENTATION ONLY. `showComments`, `setShowComments`, the
       `!showComments` toggle, the `showComments &&` conditional, the
       `<CommentList groupId postId />` props, the
       `getFullImageUrl(post.imagePath)` call, the `post.imagePath &&` guard and
       the `alt` text are all unchanged.

       WHAT CHANGED
       1. `className="post"` on the existing <article>. This is the main
          improvement: posts now have a real card surface, hairline border,
          generous padding and a light hover lift, instead of running together
          as unseparated text.

       2. The reading order is now explicit in the markup order that already
          existed (title, body, image, byline, button) but is *visually*
          grouped:
            - `post__header` around the title + byline
            - `post__body` on the content paragraph
            - `post__media` on the image
            - `post__meta` on the "By ..." line
            - `post__actions` on the comments toggle

       WHY
       The order of attention inside a post should be author -> content ->
       metadata -> actions. The title is the strongest text in the card, the
       body is softer secondary text, the byline is the smallest and quietest
       (it is metadata, not content), and the actions sit below a hairline
       divider so they read as a separate zone. Nothing is brightly coloured:
       posts are separated by surface, border and spacing, not by saturated
       boxes.

       3. The toggle button becomes `btn btn--ghost btn--sm`. Ghost weight is
          correct for a disclosure control - it must not compete with the post
          content it belongs to. It gains a tinted surface on hover so it still
          clearly responds to interaction.
       ========================================================= */
    return (
        <article className="post">
            <div className="post__header">
                <h3 className="post__title">{post.title}</h3>
            </div>

            <p className="post__body">{post.content}</p>

            {post.imagePath && (
                <img
                    className="post__media"
                    src={getFullImageUrl(post.imagePath)}
                    alt={post.title}
                />
            )}

            <p className="post__meta">By {post.firstName} {post.lastName}</p>

            <div className="post__actions">
                <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => setShowComments(!showComments)}
                >
                    {showComments ? "Hide Comments" : "Show Comments"}
                </button>
            </div>

            {showComments && (
                <CommentList
                    groupId={groupId}
                    postId={post.id}
                />
            )}
        </article>
    )
}
