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

    /* =========================================================
       GROUP POSTS TAB PANEL
       ---------------------------------------------------------
       PRESENTATION ONLY. The fetch effect, its dependency array, the
       `getGroupPosts` call, the slicing / `hasNext` logic, the
       `posts.length === 0` conditional (and both of its branches), the map with
       its `key` and props, and both `setPage` handlers are all unchanged.

       WHAT CHANGED
       1. The existing <section> gained `group-posts` and `stack` so the
          heading, the post list and the pagination get consistent vertical
          rhythm.
       2. `.section__head` wraps the <h2> so the heading row is a real layout
          unit (this is the shared section-heading treatment used app-wide).
       3. `.section__title` on the existing <h2>.
       4. `.feed` on a new wrapper around the mapped posts, so they stack with
          the same gap everywhere a list of posts appears.
       5. The empty message became a `.state` panel.
       6. `.pagination` on a new wrapper around the two existing buttons, with
          `.pagination__link` on each.

       NOTE: no "Page n" counter was added - this component never had one.
       Only the arrow controls are restyled, and they are now clearly
       navigation rather than body text.
       ========================================================= */
    return (
        <section className="group-posts stack">
            <div className="section__head">
                <h2 className="section__title">Posts</h2>
            </div>

            {posts.length === 0
                ? (
                    /* Empty state: dashed, muted, clearly "nothing here yet"
                       rather than "something went wrong". The message text is
                       the project's original wording. */
                    <div className="state">
                        <p className="state__title">No Posts Yet.</p>
                    </div>
                ) : (<div className="feed">
                        {posts.map((post) => (
                            <PostCard
                                key={post.id}
                                groupId={groupId}
                                post={post}
                            />
                        ))}
                    </div>
                )
            }

            <nav className="pagination" aria-label="Posts pagination">
                {page > 1 && (
                    <button
                        className="pagination__link"
                        onClick={() => setPage(page - 1)}
                    >
                        ← Previous
                    </button>
                )}

                {hasNext && (
                    <button
                        className="pagination__link"
                        onClick={() => setPage(page + 1)}
                    >
                        Next →
                    </button>
                )}
            </nav>
        </section>
    );
}
