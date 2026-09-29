"use client";

import { getGroupComments } from "@/lib/api/client/groups"
import { useEffect, useState } from "react"
import CreateGroupComment from "./GroupCommentsForm"
import CommentCard from "./CommentCard"

export default function CommentList({ groupId, postId }) {
    const [comments, setComments] = useState([])
    const [page, setPage] = useState(1)
    const [hasNext, setHasNext] = useState(false)
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        async function fetchComments() {
            const response = await getGroupComments(
                groupId,
                postId,
                page
            )

            const data = await response.json()

            setComments(data.slice(0, 10))
            setHasNext(data.length > 10)
        }

        fetchComments();
    }, [groupId, postId, page, refresh])

    function handleCreated() {
        setPage(1);
        setRefresh(refresh + 1);
    }

    /* =========================================================
       COMMENT THREAD
       ---------------------------------------------------------
       PRESENTATION ONLY. The fetch effect, its dependency array, the
       `getGroupComments` call, the slicing / `hasNext` logic, `handleCreated`,
       the `comments.length === 0` branch, the map with its `key` and props,
       both `setPage` handlers, the `<span> PAGE {page} </span>` text and the
       `<CreateGroupComment ... />` props are all unchanged.

       WHAT CHANGED
       1. The existing <section> became `className="comment-list"`. Comments
          are nested under a post, so they are deliberately *recessed*: a
          dashed top border, tighter spacing and (on each card) a sunken
          background with a left rule. This makes the post itself the primary
          object in the feed and the thread visibly secondary.
       2. `.comment-list__title` on the existing <h4>. It was an <h4> jumping
          straight from the post's <h3>; the class gives it the small
          uppercase "section label" treatment so it reads as a thread heading
          rather than a content heading.
       3. A new `.feed` wrapper around the mapped comments so they stack with
          the same gap the post list uses.
       4. The empty message became `.state-inline`.
       5. `.pagination` around the two existing buttons, with
          `.pagination__link` on each and `.pagination__page` on the existing
          `<span>` - so the "PAGE n" indicator reads as navigation metadata
          instead of body text.

       The markup order, the text content and every handler are untouched.
       ========================================================= */
    return (
        <section className="comment-list">
            <h4 className="comment-list__title">Comments</h4>

            {comments.length === 0 ? (
                <p className="state-inline">No comments yet.</p>
            ) : (
                <div className="feed">
                    {comments.map((comment) => (
                        <CommentCard
                            key={comment.id}
                            comment={comment}
                        />
                    ))}
                </div>
            )}

            <nav className="pagination" aria-label="Comments pagination">
                {page > 1 && (
                    <button
                        className="pagination__link"
                        onClick={() => setPage(page - 1)}
                    >
                        ← Previous
                    </button>
                )}

                <span className="pagination__page">PAGE {page}</span>

                {hasNext && (
                    <button
                        className="pagination__link"
                        onClick={() => setPage(page + 1)}
                    >
                        Next →
                    </button>
                )}
            </nav>

            <CreateGroupComment
                groupId={groupId}
                postId={postId}
                onCreated={handleCreated}
            />
        </section>
    )
}
