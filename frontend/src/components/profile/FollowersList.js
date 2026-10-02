"use client";
import { useState } from "react";
import UserCard from "../user/UserCard";

export default function FollowersList() {

    const [followers, setFollowers] = useState([]);
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(false);
    const [error, setError] = useState("");

    const controller = new AbortController();

    async function fetchFollowers(requestedPage,searchQuery,append=false) {
        setError("");
        setLoading(true);

        try {
            const response = await fetchFollowers(searchQuery, requestedPage, controller.signal);
            console.log(response);

            const result = await response.json();
            console.log(result);

            if (response.status === 404) {
                if (!append) {
                    setFollowers([]);
                }
                setLoading(false);
                return;
            }
            if (!response.ok) {
                setError(result.error || "Unable to search followers.");
                setLoading(false);
                return;
            }
            setHasMore(result.has_more);
            setPage(result.page);
            setLoading(false);

            if (append) {
                setFollowers(prev => [
                    ...prev,
                    ...result.followers
                ]);
                return;
            }
            
            setFollowers(result.followers);
        } catch (error) {
            if (error.name==="AbortError") {
                return;
            }
            console.error(error);
            setError("Unable to connect to the server.");
            setLoading(false);
        }
    }

    async function loadMore() {
        if (loading || !hasMore) {
            return;
        }
        const nextPage = page + 1;

        await fetchFollowers(
            query.trim(),
            nextPage,
            true
        );
    }

    return (
        <section className="followers">
            <h2>Followers</h2>
            <div>
            {followers.length === 0 ? (
                <p>No followers yet.</p>
            ) : (
                    followers.map((user) => (
                        <UserCard
                            key={user.id}
                            user={user}
                        />
                    ))
                )}
            </div>
            {hasMore && 
                <button
                    onClick={loadMore}
                    disabled={loading}
                >
                    {loading ? "Loading..." : "Load More"}
                </button>
            }
        </section>
    )
}