"use client";

import { getGroupMembers } from "@/lib/api/client/groups";
import { useEffect, useState } from "react";
import Search from "./PoepleSearch";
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
            console.log(data);
            setHasNext(data.length > 10);
            setMembers(data.slice(0, 10));
        }

        fetchMembers();
    }, [groupId, page, search]);

    return (
        <div>
            <div>
                <Search
                    onSearch={(value) => {
                        setSearch(value)
                        setPage(1)
                    }}
                />

                {members.length === 0 ? (
                    <p>No members found.</p>
                ) : (
                    members.map((member) => (
                        <UserCard
                            key={member.user_id}
                            user={member}
                        />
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