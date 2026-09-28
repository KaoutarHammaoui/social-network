"use client";

import Link from "next/link"
import { useState } from "react";
import GroupMembers from "./GroupMembers";
import Modal from "../Modal";

export default function GroupHearder({ group }) {
    const [showMembers, setShowMembers] = useState(false)
    return (
        <div>
            <Link href="/groups">← Back to Groups</Link>

            <h1>{group.title}</h1>
            <p>{group.description}</p>

            <button
                type="button"
                onClick={() => setShowMembers(true)}
            >
                Members
            </button>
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
