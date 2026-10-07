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

    return (
        <div className="group-content">
                <GroupDetailSidebar
                    groupId={groupId}
                    onCreatePost={() => setShowPostModal(true)}
                    onCreateEvent={() => setShowEventModal(true)}
                />

                <div className="group-main">
                    <div className="group-tabs">
                        <button
                            className={`group-tab ${activeTab === "posts" ? "active" : ""}`}
                            type="button"
                            onClick={() => setActiveTab("posts")}
                        >
                            POSTS
                        </button>

                        <button
                            className={`group-tab ${activeTab === "events" ? "active" : ""}`}
                            type="button"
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