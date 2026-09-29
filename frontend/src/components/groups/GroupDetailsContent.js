"use client";

import { useState } from "react";
import GroupPosts from "./GroupPosts";
import GroupEvents from "./GroupEvents";
import GroupDetailSidebar from "./GroupDetailSidebar";
import Modal from "../Modal";
import GroupPostsForm from "./GroupPostsForm";
import CreateEventForm from "./CreateEventForm";

export default function GroupContent({ groupId }) {
    const [activeTab, setActiveTab] = useState("posts")
    const [showPostModal, setShowPostModal] = useState(false)
    const [showEventModal, setShowEventModal] = useState(false)
    const [postRefresh, setPostRefresh] = useState(0)
    const [eventRefresh, setEventRefresh] = useState(0)

    function handlePostCreated() {
        setPostRefresh((n) => n + 1);
        setShowPostModal(false);
    }

    function handleEventCreated() {
        setEventRefresh((n) => n + 1);
        setShowEventModal(false);
    }

    /* =========================================================
       GROUP DETAIL CONTENT
       ---------------------------------------------------------
       PRESENTATION ONLY. All five state values, both creators, both
       `onCancel` callbacks, both `onClose` callbacks, both `onClick` handlers,
       the `activeTab === "posts"` / `activeTab === "events"` conditionals, the
       `refresh` props and every <Modal> prop are unchanged. `activeTab` is
       still read exactly as before - it is simply ALSO read to compute a
       className, which changes no behaviour.

       WHAT CHANGED
       1. The outer <div> gained `group-detail` - a two-column grid: tabbed
          content plus the action/invite sidebar.
       2. The first inner <div> gained `group-detail__main`.
       3. The tab strip <div> gained `tabs`; the two buttons gained
          `tab` plus a CONDITIONAL `tab--active` class.
       4. The active tab also gets `aria-selected` and `role="tab"`, and the
          strip gets `role="tablist"`. These are additive ARIA attributes that
          describe state which already existed; they do not drive anything.
       5. A new `.group-detail__aside` wrapper sits around the existing
          <GroupDetailSidebar>. The component itself already renders an
          <aside>; this wrapper is a grid cell so the two-column layout can be
          declared here rather than inside the child component.

       WHY THE TAB ACTIVE STATE MATTERS MOST
       Before this change the POSTS and EVENTS buttons were visually identical,
       so a user had no idea which panel they were looking at. `.tab--active`
       adds a teal underline and teal text - the palette's "you are here"
       colour - so the current section is unmistakable without a filled block
       of colour. The underline is a pseudo-element, so the tab's own box does
       not resize when the state changes.
       ========================================================= */
    return (
        <div className="group-detail">
            <div className="group-detail__main">
                {/* TAB STRIP.
                    `role="tablist"` describes the existing Posts/Events
                    switch. The labels and order are unchanged. */}
                <div className="tabs" role="tablist">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "posts"}
                        className={`tab${activeTab === "posts" ? " tab--active" : ""}`}
                        onClick={() => setActiveTab("posts")}
                    >
                        POSTS
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "events"}
                        className={`tab${activeTab === "events" ? " tab--active" : ""}`}
                        onClick={() => setActiveTab("events")}
                    >
                        EVENTS
                    </button>
                </div>

                {activeTab === "posts" && (
                    <GroupPosts
                        groupId={groupId}
                        refresh={postRefresh}
                    />
                )}

                {activeTab === "events" && (
                    <GroupEvents
                        groupId={groupId}
                        refresh={eventRefresh}
                    />
                )}
            </div>

            {/* GRID CELL for the action / invite sidebar. The child component
                and all of its props are untouched. */}
            <div className="group-detail__aside">
                <GroupDetailSidebar
                    groupId={groupId}
                    onCreatePost={() => setShowPostModal(true)}
                    onCreateEvent={() => setShowEventModal(true)}
                />
            </div>

            <Modal
                open={showPostModal}
                onClose={() => setShowPostModal(false)}
                title="Create Post"
            >
                <GroupPostsForm
                    groupId={groupId}
                    onCancel={() => setShowPostModal(false)}
                    onCreated={handlePostCreated}
                />
            </Modal>

            <Modal
                open={showEventModal}
                onClose={() => setShowEventModal(false)}
                title="Create Event"
            >
                <CreateEventForm
                    groupId={groupId}
                    onCancel={() => setShowEventModal(false)}
                    onCreated={handleEventCreated}
                />
            </Modal>
        </div>
    );
}
