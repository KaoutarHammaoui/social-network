"use client";

import InvitePeople from "./InvitePeople";

export default function GroupDetailSidebar({
    groupId,
    onCreatePost,
    onCreateEvent,
}) {
    return (
        <aside>
            <InvitePeople groupId={groupId} />

            <hr />

            <button
                type="button"
                onClick={onCreatePost}
            >
                + Create Post
            </button>

            <button
                type="button"
                onClick={onCreateEvent}
            >
                + Create Event
            </button>
        </aside>
    )
}
