"use client";

import Link from "next/link"
import { useState } from "react";
import GroupMembers from "./GroupMembers";
import Modal from "../Modal";
import ExpandableText from "./ExpandableText";
import GroupChat from "./GroupChat";

export default function GroupHearder({ group }) {
    const [showMembers, setShowMembers] = useState(false)
    const [showChat, setShowChat] = useState(false)
    return (
        <div className="group-header">
            <Link className="groups-back-link" href="/groups">← Back to Groups</Link>

            <h1 className="group-header-title">{group.title}</h1>
            <ExpandableText
                className="group-header-desc"
                content={group.description}
            />

            <div className="group-header-actions">
                <button
                    className="groups-secondary-btn"
                    type="button"
                    onClick={() => setShowChat(true)}
                >
                    Group Chat
                </button>
                <button
                    className="groups-secondary-btn"
                    type="button"
                    onClick={() => setShowMembers(true)}
                >
                    Members
                </button>
            </div>
            <Modal
                open={showChat}
                onClose={() => setShowChat(false)}
                title={`${group.title} Chat`}
            >
                {showChat && <GroupChat groupId={group.id} />}
            </Modal>
            <Modal
                open={showMembers}
                onClose={() => setShowMembers(false)}
                title="Members"
            >
                <GroupMembers
                    groupId={group.id}
                />
            </Modal>
        </div>
    );
}
