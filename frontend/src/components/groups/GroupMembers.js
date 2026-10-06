"use client";

import { getGroupMembers } from "@/lib/api/client/groups";
import { useEffect, useState } from "react";
import Search from "./PeopleSearch";
import UserCard from "@/components/user/UserCard";

export default function GroupMembers({ groupId }) {
    const [members, setMembers] = useState([]);
    const [page, setPage] = useState(1)
    const [hasNext, setHasNext] = useState(false);
    const [search, setSearch] = useState("");

    useEffect(() => {
        async function fetchMembers() {
            const response = await getGroupMembers(groupId, search, page);

            const data = await response.json();
            setHasNext(data.length > 15);
            setMembers(data.slice(0, 15));
        }

        fetchMembers();
    }, [groupId, page, search]);

    return (
        <div className="group-members">
            <div>
                <Search
                    onSearch={(value) => {
                        setSearch(value)
                        setPage(1)
                    }}
                />

                <div className="group-members-list">
                    {members.length === 0 ? (
                        <p className="group-empty-text">No members found.</p>
                    ) : (
                        members.map((member) => (
                            <UserCard
                                key={member.id}
                                user={member}
                            />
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
        </div>
    );
}