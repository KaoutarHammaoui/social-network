"use client";

import { useState } from "react";
import CommentList from "./GroupCommentList";
import { getFullImageUrl } from "@/lib/api/client/api";
import PostCommentHeader from "./PostCommentHeader";

export default function PostCard({ groupId, post }) {
    const [showComments, setShowComments] = useState(false)

    return (
        <article>
            <PostCommentHeader item={post} />
            <h3>{post.title}</h3>

            <p>{post.content}</p>

            {post.imagePath && (
                <img
                    src={getFullImageUrl(post.imagePath)}
                    alt={post.title}
                />
            )}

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