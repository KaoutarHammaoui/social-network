"use client";

import { getGroupNonMembers, inviteUser } from "@/lib/api/client/groups";
import { useEffect, useState } from "react";
import Search from "./PeopleSearch";
import UserCard from "@/components/user/UserCard";

export default function InvitePeople({ groupId }) {
    const [users, setUsers] = useState([])
    const [page, setPage] = useState(1)
    const [hasNext, setHasNext] = useState(false)
    const [search, setSearch] = useState("")
    const [inviteStatus, setInviteStatus] = useState({})
    const [error, setError] = useState({})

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
            setInviteStatus((prev) => {
                const next = { ...prev };
                data.forEach((user) => {
                    next[user.id] = user.invitationStatus || "";
                });
                return next;
            });
        }

        fetchNonMembers();

    }, [groupId, page, search])

    async function handleInvite(userId) {

        const response = await inviteUser(groupId, userId);
        const result = await response.json()
        if (!response.ok) {
            setError((prev) => ({
                [userId]: result.error
            }))
            return
        }
        setError({ [userId]: "" })

        setInviteStatus((prev) => ({ ...prev, [userId]: "pending" }));
    }

    return (
        <div className="invite-people">
            <div>
                <h2 className="sidebar-title">Invite People</h2>

                <Search
                    onSearch={(value) => {
                        setSearch(value);
                        setPage(1);
                    }}
                />

                <div className="invite-people-list">
                    {users.length === 0 ? (
                        <p className="group-empty-text">No users found.</p>
                    ) : (
                        users.map((user) => (
                            <div className="invite-user-row" key={user.id}>
                                <UserCard
                                    key={user.id}
                                    user={user}
                                />
                                {error[user.id] && (
                                    <p className="error-form">{error[user.id]}</p>
                                )}
                                {inviteStatus[user.id] === "pending" ? (
                                    <button className="groups-primary-btn" type="button" disabled>
                                        ✓ Invite Sent
                                    </button>
                                ) : (
                                    <button
                                        className="groups-primary-btn"
                                        type="button"
                                        onClick={() => handleInvite(user.id)}
                                    >
                                        Invite
                                    </button>
                                )}

                            </div>
                        ))

                    )}
                </div>

                <div className="groups-pagination">
                    {page > 1 ? (
                        <button className="group-page-btn" onClick={() => setPage(page - 1)}>
                            ← Previous
                        </button>
                    ) : (
                        <button className="group-page-btn" disabled>
                            ← Previous
                        </button>
                    )}

                    <span className="pagination-page">Page {page}</span>

                    {hasNext ? (
                        <button className="group-page-btn" onClick={() => setPage(page + 1)}>
                            Next →
                        </button>
                    ) : (
                        <button className="group-page-btn" disabled>
                            Next →
                        </button>
                    )}
                </div>

            </div>
        </div >
    );
}