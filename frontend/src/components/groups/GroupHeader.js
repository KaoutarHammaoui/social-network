"use client";

import Link from "next/link"
import { useState } from "react";
import GroupMembers from "./GroupMembers";
import Modal from "../Modal";

export default function GroupHearder({ group }) {
    const [showMembers, setShowMembers] = useState(false)
    return (
        <div className="group-header">
            <Link className="groups-back-link" href="/groups">← Back to Groups</Link>

            <h1 className="group-header-title">{group.title}</h1>
            <p className="group-header-desc">{group.description}</p>

            <div className="group-header-actions">
                <button
                    className="groups-secondary-btn"
                    type="button"
                    onClick={() => setShowMembers(true)}
                >
                    Members
                </button>
            </div>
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
