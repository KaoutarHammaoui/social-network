"use client";

import { useState } from "react";
import CommentList from "./GroupCommentList";
import { getFullImageUrl } from "@/lib/api/client/api";
import PostCommentHeader from "./PostCommentHeader";

export default function PostCard({ groupId, post }) {
    const [showComments, setShowComments] = useState(false)

    return (
        <article className="post-card">
            <PostCommentHeader item={post} />
            <h3 className="post-title">{post.title}</h3>

            <p className="post-text">{post.content}</p>

            {post.imagePath && (
                <img
                    className="group-post-image"
                    src={getFullImageUrl(post.imagePath)}
                    alt={post.title}
                />
            )}

            <button
                className="groups-secondary-btn"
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