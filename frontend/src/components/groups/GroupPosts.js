"use client";

import { getGroupPosts } from "@/lib/api/client/groups";
import { useEffect, useState } from "react";
import PostCard from "./PostCard";

export default function GroupPosts({ groupId, refresh = 0 }) {
    const [posts, setPosts] = useState([]);
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false)

    useEffect(() => {
        async function fetchPosts() {
            const response = await getGroupPosts(groupId, page);
            const data = await response.json();

            setPosts(data.slice(0, 10));
            setHasNext(data.length > 10);
        }

        fetchPosts();
    }, [groupId, page, refresh])

    return (
        <section>
            <h2>Posts</h2>

            {posts.length === 0
                ? (
                    <p>No Posts Yet. </p>
                ) : (posts.map((post) => (
                    <PostCard
                        key={post.id}
                        groupId={groupId}
                        post={post}
                    />
                ))
                )}

            {page > 1 && (
                <button onClick={() => setPage(page - 1)}>
                    ← Previous
                </button>
            )}

            {hasNext && (
                <button onClick={() => setPage(page + 1)}>
                    Next →
                </button>
            )}
        </section>
    );
}