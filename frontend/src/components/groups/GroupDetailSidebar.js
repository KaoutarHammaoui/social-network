"use client";

import InvitePeople from "./InvitePeople";

export default function GroupDetailSidebar({
    groupId,
    onCreatePost,
    onCreateEvent,
}) {
    return (
        <aside className="sidebar-card group-detail-sidebar">
            <InvitePeople groupId={groupId} />

            <hr />

            <button
                className="groups-primary-btn"
                type="button"
                onClick={onCreatePost}
            >
                + Create Post
            </button>

            <button
                className="groups-secondary-btn"
                type="button"
                onClick={onCreateEvent}
            >
                + Create Event
            </button>
        </aside>
    )
}
