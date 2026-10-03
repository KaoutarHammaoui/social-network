"use client";

import { requestToJoin } from "@/lib/api/client/groups";
import Link from "next/link";
import { useState } from "react";

export default function GroupCard({ group }) {
    const [error, setError] = useState("")
    const [btnState , setBtnState] = useState(group.membershipStatus)

    async function handleJoinRequest(groupId) {
        const response = await requestToJoin(group.id)
        const result = await response.json()
        if (!response.ok) {
            setError(result.error || "failed to send Join Request")
            return
        }
        setBtnState("pending")
    }

    return (
        <div className="group-card">
            <h2>{group.title}</h2>
            <p>{group.description}</p>
            {error && <p>{error}</p>}
            {btnState === "member" ? (
                <Link href={`/groups/${group.id}`}>
                    View Group
                </Link>
            ) : btnState === "pending" ? (
                <button disabled>
                    ✓ Request Sent
                </button>
            ) : (
                <button onClick={() => handleJoinRequest(group.id)}>
                    Send request
                </button>

            )}
        </div>
    )
} 