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

    return (
        <section>
            <h4>Comments</h4>

            {comments.length === 0 ? (
                <p>No comments yet.</p>
            ) : (
                comments.map((comment) => (
                    <CommentCard
                        key={comment.id}
                        comment={comment}
                    />
                ))
            )}

            {page > 1 && (
                <button onClick={() => setPage(page - 1)}>
                    ← Previous
                </button>
            )}

            <span> PAGE {page} </span>

            {hasNext && (
                <button onClick={() => setPage(page + 1)}>
                    Next →
                </button>
            )}

            <CreateGroupComment
                groupId={groupId}
                postId={postId}
                onCreated={handleCreated}
            />
        </section>
    )
}
