"use client";

import InvitePeople from "./InvitePeople";

export default function GroupDetailSidebar({
    groupId,
    onCreatePost,
    onCreateEvent,
}) {
    /* =========================================================
       GROUP DETAIL SIDEBAR
       ---------------------------------------------------------
       PRESENTATION ONLY. Both callbacks, the `groupId` prop, the existing
       <hr /> and the two buttons' `type` / `onClick` are all unchanged.

       WHAT CHANGED
       1. `className="sidebar sidebar--bare"` on the existing <aside>. The
          `--bare` modifier removes the surface and border because the
          components rendered inside (the invite panel) already provide their
          own cards - two nested bordered boxes would look like a mistake.
       2. The two buttons become `btn btn--secondary btn--block`. They are the
          group's two content-creation actions; they sit side by side in a
          narrow column, so equal-width blocks read as a coherent pair of
          choices. Secondary weight, not primary: the group title and content
          are the focus, and these are contextual actions.
       3. The <hr /> gained `section__divider` purely for its 1px, low-contrast
          treatment and spacing.
       ========================================================= */
    return (
        <aside className="sidebar sidebar--bare">
            <InvitePeople groupId={groupId} />

            <hr className="section__divider" />

            <button
                type="button"
                className="btn btn--secondary btn--block"
                onClick={onCreatePost}
            >
                + Create Post
            </button>

            <button
                type="button"
                className="btn btn--secondary btn--block"
                onClick={onCreateEvent}
            >
                + Create Event
            </button>
        </aside>
    )
}
