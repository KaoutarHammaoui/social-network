"use client";

import { getGroupPosts } from "@/lib/api/client/groups";
import { useEffect, useState } from "react";

export default function GroupPosts({ groupId }) {
    const [posts, setPosts] = useState([]);

    useEffect(() => {
        async function fetchPosts() {
            const response = await getGroupPosts(groupId);
            const data = await response.json();

            setPosts(data);
        }

        fetchPosts();
    }, [groupId]);

    return (
        <section>
            <h2>Posts</h2>

            <button>
                Create post
            </button>

            {posts.map((post) => (
                <article key={post.id}>
                    <h3>{post.title}</h3>
                    <p>{post.content}</p>

                    {post.imagePath && (
                        <img
                            src={post.imagePath}
                            alt={post.title}
                        />
                    )}
                </article>
            ))}
        </section>
    );
}