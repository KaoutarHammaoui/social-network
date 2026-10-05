"use client";
import { useEffect, useRef, useState } from "react";
import UserCard from "../user/UserCard";import { searchFollowers } from "@/lib/api/client/users";

export default function FollowersList({profileId}) {

    const [followers, setFollowers] = useState([]);
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(false);
    const [error, setError] = useState("");

    const controllerRef = useRef(null);

    useEffect(() => {
        const trimedQuery = query.trim();

        if (!trimedQuery) {
            setError("");
            setLoading(false);
            setHasMore(false);
            fetchFollowers("", 1);
            return;
        }
        const timer = setTimeout(() => {
            fetchFollowers(trimedQuery, 1);
        }, 500);

        return () => {
            clearTimeout(timer);
            controllerRef.current?.abort();
        }
    }, [query]);

    async function fetchFollowers(searchQuery,requestedPage,append=false) {
        setError("");
        setLoading(true);
        if (!append) {
            setFollowers([]);
        }

        controllerRef.current?.abort();
        const controller = new AbortController();

        controllerRef.current = controller;

        try {
            const response = await searchFollowers(profileId, searchQuery, requestedPage, controller.signal);
            console.log(response);

            const result = await response.json();
            console.log(result);

            if (response.status === 404) {
                if (!append) {
                    setFollowers([]);
                    setPage(1);
                }
                setHasMore(false);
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
            {/* search followers
                add search bar and error
            */}
            <div>
                <input
                    type='search'
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder='Search users...'
                />
                {loading && <p>Searching...</p>}
                {error && <p>{error}</p>}
                
                {!loading && !error && query.trim() && followers.length === 0 && (
                    <p>No users found.</p>
                )}
            </div>
            <div>
            {followers.length === 0 && !query.trim()? (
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