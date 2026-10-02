"use client";

import { useEffect, useRef, useState } from 'react';
import { searchUsers } from '@/lib/api/client/users';
import UserCard from './UserCard';

export default function UserSearch() {
    const [query, setQuery] = useState("");
    const [users, setUsers] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const controllerRef = useRef(null);

    useEffect(() => {
        const trimedQuery=query.trim()

        if (!trimedQuery) {
            setUsers([]);
            setError("");
            setPage(1);
            setHasMore(false);
            setLoading(false);
            return;
        }

        const timer= setTimeout(() => {
            handleSearch(trimedQuery, 1);
        }, 500);

        return () => {
            clearTimeout(timer);
            controllerRef.current?.abort();
        }
    },[query])

    async function handleSearch(searchQuery,requestedPage,append=false) {
        setError("");
        setLoading(true);
        controllerRef.current?.abort();
        const controller = new AbortController();

        controllerRef.current = controller;

        try {
            const response = await searchUsers(searchQuery,requestedPage,controller.signal);
            console.log(response);
            
            const result = await response.json();
            console.log(result);
            
            if (response.status === 404) {
                if (!append) {
                    setUsers([]);
                }
                setLoading(false);
                return;
            }
            if (!response.ok) {
                setError(result.error || "Unable to search users.");
                setLoading(false);
                return;
            }
            
            setHasMore(result.has_more);
            setPage(result.page);
            setLoading(false);

            if (append) {
                setUsers(prev => [
                    ...prev,
                    ...result.users
                ]);
                return;
            }

            setUsers(result.users);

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

        await handleSearch(
            query.trim(),
            nextPage,
            true
        );
    }

    return (
        <div>
            <input
                type='search'
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search users...'
            />
            {loading && <p>Searching...</p>}
            {error && <p>{error}</p>}
            
            {!loading && !error && query.trim() && users.length === 0 && (
                <p>No users found.</p>
            )}
            <div>
                {users.map((user) => (
                    <UserCard
                        key={user.id}
                        user={user}
                    />
                ))}
            </div>
            {hasMore && (
                <button
                    onClick={loadMore}
                    disabled={loading}
                >
                   {loading ? "Loading..." : "Load More"}
                </button>
            )}
        </div>
    )
}