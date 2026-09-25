"use client";

import { getGroupMembers } from "@/lib/api/client/groups";
import { useEffect, useState } from "react";
import MemberSearch from "./MembersSearch";

export default function GroupMembers({ groupId, onClose }) {
    const [members, setMembers] = useState([]);
    const [page, setPage] = useState(1)
    const [hasNext, setHasNext] = useState(false);
    const [search, setSearch] = useState("");

    useEffect(() => {
        async function fetchMembers() {
            const response = await getGroupMembers(groupId, search, page);

            const data = await response.json();

            setHasNext(data.length > 10);
            setMembers(data.slice(0, 10));
        }

        fetchMembers();
    }, [groupId, page, search]);

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg w-96">

                <div className="flex justify-between">
                    <h2>Members</h2>

                    <button onClick={onClose}>
                        ✕
                    </button>
                </div>
                <MemberSearch
                    onSearch={(value) => {
                        setSearch(value)
                        setPage(1)
                    }}
                />

                {members.length === 0 ? (
                    <p>No members found.</p>
                ) : (
                    members.map((member) => (
                        <div key={member.id}>
                            <p>
                                {member.firstName} {member.lastName}
                            </p>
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