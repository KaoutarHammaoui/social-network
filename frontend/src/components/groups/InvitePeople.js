"use client";

import { getGroupNonMembers, inviteUser } from "@/lib/api/client/groups";
import { useEffect, useState } from "react";
import Search from "./PoepleSearch";
import UserCard from "@/components/user/UserCard";

export default function InvitePeople({ groupId, onClose }) {
    const [users, setUsers] = useState([])
    const [page, setPage] = useState(1)
    const [hasNext, setHasNext] = useState(false)
    const [search, setSearch] = useState("")
    const [invited, setInvited] = useState([])
    const [error, setError] = useState("")

    useEffect(() => {

        async function fetchNonMembers() {

            const response = await getGroupNonMembers(
                groupId,
                search,
                page
            )

            const data = await response.json();

            setHasNext(data.length > 10);
            setUsers(data.slice(0, 10));
        }

        fetchNonMembers();

    }, [groupId, page, search])

    async function handleInvite(userId) {

        const response = await inviteUser(groupId, userId);
        const result = await response.json()
        if (!response.ok) {
            setError(result.error)
            return
        }

        setInvited((prev) => [...prev, userId]);
    }

    return (
        <div>
            <div>
                <h2>Invite People</h2>

                <Search
                    onSearch={(value) => {
                        setSearch(value);
                        setPage(1);
                    }}
                />

                {users.length === 0 ? (
                    <p>No users found.</p>
                ) : (
                    users.map((user) => (
                        <div key={user.user_id}>
                            <UserCard
                                key={user.user_id}
                                user={user}
                            />                            {error && <p>{error}</p>}
                            {invited.includes(user.user_id) ? (
                                <span>Invited</span>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => handleInvite(user.user_id)}
                                >
                                    Invite
                                </button>
                            )}

                        </div>
                    ))
                )}

                {page > 1 && (
                    <button onClick={() => setPage(page - 1)}>
                        ←
                    </button>
                )}

                {hasNext && (
                    <button onClick={() => setPage(page + 1)}>
                        →
                    </button>
                )}

            </div>
        </div>
    );
}