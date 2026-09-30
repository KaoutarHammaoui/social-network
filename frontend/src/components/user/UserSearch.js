"use client";

import { useEffect, useState } from 'react';
import { searchUsers } from '@/lib/api/client/users';
import UserCard from './UserCard';

export default function UserSearch() {
    const [query, setQuery] = useState("");
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const trimedQuery=query.trim()

        if (!trimedQuery) {
            setUsers([]);
            setError("");
            setLoading(false);
            return;
        }
        const controller = new AbortController();

        const timer= setTimeout(() => {
            handleSearch(trimedQuery,controller)
        }, 500);

        return () => {
            clearTimeout(timer);
            controller.abort();
        }
    },[query])

    async function handleSearch(searchQuery,controller) {
        setError("");
        setLoading(true)

        try {
            const response = await searchUsers(searchQuery,1,controller.signal);
            console.log(response);
            
            const result = await response.json();
            console.log(result);
            
            if (response.status===404) {
                setUsers([]);
                return;
            }
            if (!response.ok) {
                setError(result.error || "Unable to search users.");
                return;
            }

            setUsers(result.users);

        } catch (error) {
            if (error.name==="AbortError") {
                return;
            }
            console.error(error);
            setError("Unable to connect to the server.");
        } finally {
            setLoading(false);
        }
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
        </div>
    )
}