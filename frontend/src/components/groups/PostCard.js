"use client";

import { useState } from "react";
import CommentList from "./GroupCommentList";
import { getFullImageUrl } from "@/lib/api/client/api";
import PostCommentHeader from "./PostCommentHeader";
import ExpandableText from "./ExpandableText";

export default function PostCard({ groupId, post }) {
    const [showComments, setShowComments] = useState(false)

    return (
        <article className="post-card">
            <PostCommentHeader item={post} />
            <h3 className="post-title">{post.title}</h3>

            <ExpandableText
                className="post-text"
                content={post.content}
            />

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