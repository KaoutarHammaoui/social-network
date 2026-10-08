"use client";
import { useEffect, useRef, useState } from "react";
import UserCard from "../user/UserCard";
import { searchFollowList} from "@/lib/api/client/users";
import { capitalize } from "@/lib/utils/helpers";

export default function FollowList({profileId,type}) {

    const [followList, setFollowList] = useState([]);
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(false);
    const [error, setError] = useState("");

    const controllerRef = useRef(null);

    useEffect(() => {
        const trimmedQuery = query.trim();

        const timer = setTimeout(() => {
            fetchFollowList(trimmedQuery, 1);
        }, trimmedQuery? 500 : 0);

        return () => {
            clearTimeout(timer);
            controllerRef.current?.abort();
        }
    }, [query, profileId]);

    async function fetchFollowList(searchQuery,requestedPage,append=false) {
        setError("");
        setLoading(true);
        if (!append) {
            setFollowList([]);
        }

        controllerRef.current?.abort();
        const controller = new AbortController();

        controllerRef.current = controller;

        try {
            const response = await searchFollowList(profileId, type, searchQuery, requestedPage, controller.signal);
            console.log(response);

            const result = await response.json();
            console.log(result);

            if (response.status === 404) {
                if (!append) {
                    setFollowList([]);
                    setPage(1);
                }
                setHasMore(false);
                setLoading(false);
                return;
            }
            if (!response.ok) {
                setError(result.error || "Unable to search "+type+".");
                setLoading(false);
                return;
            }
            setHasMore(result.has_more);
            setPage(result.page);
            setLoading(false);

            if (append) {
                setFollowList(prev => [
                    ...prev,
                    ...result[type]
                ]);
                return;
            }
            
            setFollowList(result[type]);
        } catch (error) {
            if (error.name === "AbortError") {
                setLoading(false);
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

        await fetchFollowList(
            query.trim(),
            nextPage,
            true
        );
    }

    return (
        <section className="follow-list">
            <h2 className="profile-section-title">{ capitalize(type)}</h2>
            {/* search followList
                add search bar and error
            */}
            <div className="follow-list-search">
                <input
                    className="follow-list-input"
                    type='search'
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder='Search users...'
                />
                {loading && <p className="follow-list-status">Searching...</p>}
                {error && <p className="follow-list-error">{error}</p>}
                
                {!loading && !error && query.trim() && followList.length === 0 && (
                    <p className="follow-list-empty">No users found.</p>
                )}
            </div>
            <div className="follow-list-results">
            {followList.length === 0 && !query.trim()? (
                <p className="follow-list-empty">No {type} yet.</p>
            ) : (
                    followList.map((user) => (
                        <UserCard
                            key={user.id}
                            user={user}
                        />
                    ))
                )}
            </div>
            {hasMore && 
                <div className="follow-search-footer">
                    <button
                        className="follow-list-load-more"
                        onClick={loadMore}
                        disabled={loading}
                    >
                        {loading ? "Loading..." : "Load More"}
                    </button>
                </div>
               
            }
        </section>
    )
}
