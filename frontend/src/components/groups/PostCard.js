"use client";

import { useState } from "react";
import CommentList from "./GroupCommentList";

export default function PostCard({ groupId, post }) {
    const [showComments, setShowComments] = useState(false)

    return (
        <article>
            <h3>{post.title}</h3>

            <p>{post.content}</p>

            {post.imagePath && (
                <img
                    src={post.imagePath}
                    alt={post.title}
                />
            )}
            <p>By {post.firstName}</p>

            <button
                type="button"
                onClick={() => setShowComments(!showComments)}
            >
                {showComments ? "Hide Comments" : "Show Comments"}
            </button>

            {showComments && (
                <CommentList
                    groupId={groupId}
                    postId={post.id}
                />
            )}
        </article>
    )
}