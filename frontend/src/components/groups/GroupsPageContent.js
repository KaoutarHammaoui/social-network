"use client";

import { useState } from "react";

import GroupsSidebar from "./GroupsSidebar";
import GroupsList from "./GroupsList";
import CreateGroupForm from "./CreateGroupForm";
import Modal from "../Modal";

export default function GroupsPageContent({ groups, search }) {
    const [showCreateForm, setShowCreateForm] = useState(false);

    /* =========================================================
       GROUPS PAGE CONTENT
       ---------------------------------------------------------
       PRESENTATION ONLY. `showCreateForm`, the `onCreateGroup` /
       `onCancel` callbacks, the `open` / `title` / `children` props passed to
       <Modal>, the `groups.length === 0` condition and both of its message
       branches are all unchanged.

       WHAT CHANGED
       1. The wrapper <main className="groups-page"> became a
          <div className="groups-page">. The (main) layout already provides the
          page's single <main> landmark, and this one was nested inside it.
       2. A fragment was introduced so the <Modal> can sit OUTSIDE the
          `.groups-page` grid. A `<dialog>` is `position: fixed` when open, but
          keeping it out of the grid means it can never occupy - or visually
          disturb - a grid cell.
       3. A new `<div className="groups-page__content">` wraps the results
          area, so the sidebar occupies the first grid column and the results
          the second. Because the wrapper appears after the sidebar in the DOM,
          the visual order matches the reading/tab order.
       4. The empty message became `.state`, and the "Create Group" flow is
          unchanged.

       WHY
       The sidebar + results two-column layout was the intended structure but
       had no layout at all, so the two were simply stacked. This gives the
       results grid the remaining width, which is what makes group cards
       scannable side by side.
       ========================================================= */
    return (
        <>
            <div className="groups-page">
                <GroupsSidebar
                    onCreateGroup={() => setShowCreateForm(true)}
                />

                {/* RESULTS COLUMN. Holds the group card grid or the empty
                    state. */}
                <div className="groups-page__content">
                    {groups.length === 0 ? (
                        /* Empty results. `.state` is a dashed, low-contrast
                           panel - an empty search result is a normal outcome,
                           so it must not look like an error. The message text
                           and both of its branches are the original wording. */
                        <div className="state">
                            <p className="state__title">
                                {search
                                    ? `No results for "${search}".`
                                    : "No groups yet."}
                            </p>
                        </div>
                    ) : (
                        <GroupsList groups={groups} />
                    )}
                </div>
            </div>

            <Modal
                open={showCreateForm}
                onClose={() => setShowCreateForm(false)}
                title="Create Group"
            >
                <CreateGroupForm
                    onCancel={() => setShowCreateForm(false)}
                />
            </Modal>
        </>
    );
}
