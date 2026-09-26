"use client";

import { getGroupPosts } from "@/lib/api/client/groups";
import { useEffect, useState } from "react";
import GroupPostsForm from "./GroupPostsForm";
import PostCard from "./PostCard";

export default function GroupPosts({ groupId }) {
    const [posts, setPosts] = useState([]);
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false)
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        async function fetchPosts() {
            const response = await getGroupPosts(groupId, page);
            const data = await response.json();

            setPosts(data.slice(0, 10));
            setHasNext(data.length > 10);
        }

        fetchPosts();
    }, [groupId, page, refresh])

    function handleCreated() {
        setPage(1);
        setRefresh(refresh + 1);
    }


    return (
        <section>
            <h2>Posts</h2>

            <GroupPostsForm
                groupId={groupId}
                onCreated={handleCreated}
            />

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