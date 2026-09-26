"use client";

import { useState } from "react";
import GroupPosts from "./GroupPosts";
import GroupEvents from "./GroupEvents";

export default function GroupContent({ groupId }) {
    const [activeTab, setActiveTab] = useState("posts");

    return (
        <div>
            <div>
                <button onClick={() => setActiveTab("posts")}>
                    POSTS
                </button>

                <button onClick={() => setActiveTab("events")}>
                    EVENTS
                </button>
            </div>

            {activeTab === "posts" && (
                <GroupPosts groupId={groupId} />
            )}

            {activeTab === "events" && (
                <GroupEvents groupId={groupId} />
            )}
        </div>
    );
}