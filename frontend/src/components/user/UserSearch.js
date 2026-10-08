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

    function handleQueryChange(e) {
        const nextQuery = e.target.value;

        setQuery(nextQuery);

        if (!nextQuery.trim()) {
            controllerRef.current?.abort();
            setUsers([]);
            setError("");
            setPage(1);
            setHasMore(false);
            setLoading(false);
        }
    }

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


    const showDropdown = query.trim() || loading || error;

    return (
        <div className='header-center user-search'>
            <div className="search-container">
                <span className="search-icon"> 
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"/>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                    </svg>
                </span>
                <input
                    type='search'
                    value={query}
                    onChange={handleQueryChange}
                    placeholder='Search users...'
                    className="search-input"
                />
                <kbd className="search-shortcut">⌘K</kbd>
            </div>

            {showDropdown && (
                <div className="user-search-dropdown">
                    <div className="user-search-results">
                        {loading && users.length === 0 && (
                            <p className="user-search-message">Searching...</p>
                        )}
                        {error && (
                            <p className="user-search-message user-search-error">{error}</p>
                        )}
                        
                        {!loading && !error && query.trim() && users.length === 0 && (
                            <p className="user-search-message">No users found.</p>
                        )}
                        {users.map((user) => (
                            <UserCard
                                key={user.id}
                                user={user}
                                onClick={()=>setQuery("")}
                            />
                        ))}
                    </div>
                    {hasMore && (
                        <div className="user-search-footer">
                            <button
                                className="user-search-load-more"
                                onClick={loadMore}
                                disabled={loading}
                            >
                               {loading ? "Loading..." : "Load More"}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
