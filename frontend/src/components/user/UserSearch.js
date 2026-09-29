"use client";

import { useState } from 'react';
import { searchUsers } from '@/lib/api/client/users';
import UserCard from './UserCard';

export default function UserSearch() {
    const [query, setQuery] = useState("");
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSearch(e) {
        e.preventDefault();

        setError("");

        if (!query.trim()) {
            setUsers([]);
            return;
        }

        try {
            const response = await searchUsers(query);
            console.log(response);
            
            if (!response.ok) {
                // setError(result.error || "Unable to search users");
                setError( "Unable to search users");
                return;
            }
            const result = await response.json();
            console.log(result);

            setUsers(result.users || []);
        } catch (error) {
            console.error(error);
            setError("Unable to connect to the server.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <form onSubmit={handleSearch}>
                <input
                    type='search'
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder='Search users...'
                />

                <button type='submit' disabled={loading}>
                    {loading? "Searching...":"Search"}
                </button>
            </form>
            {error && <p>{error}</p>}
            
            {!loading && !error && query && users.length === 0 && (
                <p>No users found.</p>
            )}
            <div>
                {users.map((user) => (
                    <UserCard
                        key={user.user_id}
                        user={user}
                    />
                ))}
            </div>
        </div>
    )
}