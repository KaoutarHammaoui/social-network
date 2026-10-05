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
        <section className="group-posts">
            {posts.length === 0
                ? (
                    <p className="group-empty-text">No Posts Yet. </p>
                ) : (posts.map((post) => (
                    <PostCard
                        key={post.id}
                        groupId={groupId}
                        post={post}
                    />
                ))
                )}

            <div className="groups-pagination">
                {page > 1 ? (
                    <button className="group-page-btn" onClick={() => setPage(page - 1)}>
                        ← Previous
                    </button>
                ) : (
                    <button className="group-page-btn" disabled>
                        ← Previous
                    </button>
                )}

                <span className="pagination-page">Page {page}</span>

                {hasNext ? (
                    <button className="group-page-btn" onClick={() => setPage(page + 1)}>
                        Next →
                    </button>
                ) : (
                    <button className="group-page-btn" disabled>
                        Next →
                    </button>
                )}
            </div>
        </section>
    );
}