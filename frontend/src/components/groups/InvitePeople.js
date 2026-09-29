"use client";

import { getGroupNonMembers, inviteUser } from "@/lib/api/client/groups";
import { useEffect, useState } from "react";
import Search from "./PoepleSearch";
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
                    next[user.user_id] = user.invitationStatus || "";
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

    /* =========================================================
       INVITE PEOPLE PANEL
       ---------------------------------------------------------
       PRESENTATION ONLY. The fetch effect, its dependency array, `handleInvite`,
       the `inviteUser` call, every state value and updater, the
       `users.map(...)` loop, both `key`s, the `users.length === 0` branch, the
       `inviteStatus[user.user_id] === "pending"` ternary, the per-user
       `error[user.user_id]` lookup, both page buttons and their
       `onClick={() => setPage(...)}` handlers are all unchanged.

       WHAT CHANGED
       1. `user-list` / `user-list__title` / `user-list__items` /
          `user-list__actions` on the existing wrappers. The outer <div> now
          carries `.user-list` so the panel has its own surface; the inner
          existing <div> becomes the titled items region.
       2. The heading <h2> lost nothing but gained `.user-list__title`. It was
          an <h2>, i.e. the same level as a page/section title - the class
          drops it to sidebar-label weight so it does not compete with the
          group's own title.
       3. Each user's existing <div> wrapper became `.user-row` and got
          `.user-row__action` on the button. The row layout is what places the
          "Invite" button at the trailing edge of the identity, in line with
          how every other list in the app (members, followers) is arranged.
       4. The error <p> became `.notice .notice--error`.
       5. Compact pagination classes on the existing prev/next buttons, plus
          `.pagination__link` - in a narrow sidebar these are icon-only and
          must not take the width of a full button.
       6. The per-user button uses the button hierarchy: teal accent-soft for
          the confirmed "Invite Sent" state, secondary for the live "Invite"
          action.
       ========================================================= */
    return (
        <div className="user-list">
            <h2 className="user-list__title">Invite People</h2>

            <div>
                <Search
                    onSearch={(value) => {
                        setSearch(value);
                        setPage(1);
                    }}
                />
            </div>

            {/* SCROLLABLE RESULTS.
                `max-height` + `overflow-y` + a soft bottom fade means a long
                member list scrolls inside the sidebar instead of stretching the
                page, and the fade signals there is more to scroll. */}
            <div className="user-list__items">
                {users.length === 0 ? (
                    <p className="state-inline">No users found.</p>
                ) : (
                    users.map((user) => (
                        <div key={user.user_id} className="user-row">
                            <UserCard
                                key={user.user_id}
                                user={user}
                            />
                            {error[user.user_id] && (
                                <p className="notice notice--error">{error[user.user_id]}</p>
                            )}
                            {inviteStatus[user.user_id] === "pending" ? (
                                /* Confirmed state -> the teal accent, which
                                   the palette reserves for positive/special
                                   states. */
                                <button
                                    type="button"
                                    className="btn btn--accent-soft btn--sm user-row__action"
                                    disabled
                                >
                                    ✓ Invite Sent
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className="btn btn--secondary btn--sm user-row__action"
                                    onClick={() => handleInvite(user.user_id)}
                                >
                                    Invite
                                </button>
                            )}

                        </div>
                    ))

                )}
            </div>

            {/* COMPACT PAGINATION - icon-only, left aligned, hidden unless
                there is somewhere to go. No page counter was added here: the
                original component rendered only the two arrows, and adding one
                would be new content rather than new styling. */}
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
        </div >
    );
}
