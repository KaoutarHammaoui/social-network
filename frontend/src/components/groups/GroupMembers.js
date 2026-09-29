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

    /* =========================================================
       GROUP MEMBERS (rendered inside the "Members" modal)
       ---------------------------------------------------------
       PRESENTATION ONLY. The fetch effect, its dependency array, the
       `getGroupMembers` call, the `data.slice(0, 10)` / `> 10` logic, the
       `onSearch` callback that sets `search` and resets `page`, the
       `members.map(...)` loop, the `key`, the `members.length === 0` branch and
       both `onClick={() => setPage(...)}` handlers are all unchanged.

       WHAT CHANGED
       1. `.user-list` on the outer <div> (the panel surface) and
          `.user-list__items` on the existing inner <div>, which becomes a
          scrollable region with a soft bottom fade. Inside a modal the list
          must scroll rather than push the dialog past the viewport - this is
          what makes a large group usable.
       2. The empty message became `.state-inline` so "No members found."
          reads as a quiet placeholder, not as an error.
       3. Compact pagination classes on the two arrow-only buttons.

       NOTE: no page counter is added here either - the original rendered only
       the two arrows, and the counter already exists in the components that
       had it.
       ========================================================= */
    return (
        <div className="user-list">
            <div className="user-list__items">
                <Search
                    onSearch={(value) => {
                        setSearch(value)
                        setPage(1)
                    }}
                />

                {members.length === 0 ? (
                    <p className="state-inline">No members found.</p>
                ) : (
                    members.map((member) => (
                        <UserCard
                            key={member.user_id}
                            user={member}
                        />
                    ))
                )}

                {/* COMPACT PAGINATION - icon only, so it stays out of the way
                    inside a modal. */}
                <div className="pagination pagination--compact">
                    {page > 1 && (
                        <button
                            className="pagination__link"
                            onClick={() => setPage(page - 1)}
                            aria-label="Previous page"
                        >
                            ←
                        </button>
                    )}

                    {hasNext && (
                        <button
                            className="pagination__link"
                            onClick={() => setPage(page + 1)}
                            aria-label="Next page"
                        >
                            →
                        </button>
                    )}
                </div>

            </div>
        </div>
    );
}
