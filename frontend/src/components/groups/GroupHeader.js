"use client";

import Link from "next/link"
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { chatSocket } from "@/lib/api/client/websocket";
import GroupMembers from "./GroupMembers";
import Modal from "../Modal";
import ExpandableText from "./ExpandableText";
import GroupChat from "./GroupChat";

export default function GroupHearder({ group }) {
    const { user } = useAuth();
    const [showMembers, setShowMembers] = useState(false)
    const [showChat, setShowChat] = useState(false)
    const [hasNewMessages, setHasNewMessages] = useState(false)

    useEffect(() => {
        if (!user?.id) return undefined;

        const handleGroupMessage = (event) => {
            const message = event.message ?? event;
            if (
                Number(message.group_id) !== Number(group.id) ||
                Number(message.sender_id) === Number(user?.id) ||
                showChat
            ) {
                return;
            }
            setHasNewMessages(true);
        };

        chatSocket.on("group", handleGroupMessage);
        return () => chatSocket.off("group", handleGroupMessage);
    }, [group.id, showChat, user?.id]);

    const openGroupChat = () => {
        setHasNewMessages(false);
        setShowChat(true);
    };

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
                    className="groups-secondary-btn group-chat-control"
                    type="button"
                    onClick={openGroupChat}
                    aria-label={hasNewMessages ? "Group Chat, new messages" : "Group Chat"}
                >
                    Group Chat
                    {hasNewMessages && (
                        <span className="group-chat-notification-dot" aria-hidden="true" />
                    )}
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
