"use client";

import { requestToJoin } from "@/lib/api/client/groups";
import Link from "next/link";
import { useState } from "react";
import ExpandableText from "./ExpandableText";

export default function GroupCard({ group }) {
    const [error, setError] = useState("")
    const [btnState , setBtnState] = useState(group.membershipStatus)
    async function handleJoinRequest(groupId) {
        const response = await requestToJoin(groupId)
        const result = await response.json()
        if (!response.ok) {
            setError(result.error || "failed to send Join Request")
            return
        }
        setBtnState("pending")
    }

    return (
        <div className="group-card">
            <div className="group-card__top">
                <div className="group-card__artwork" aria-hidden="true" />
                <div className="group-card__details">
                    <h2 className="group-card-title">{group.title}</h2>
                    <ExpandableText
                        className="group-card-desc"
                        expandedClassName="is-expanded"
                        content={group.description}
                        maxLength={70}
                    />
                </div>
            </div>
            {error && <p className="error-form">{error}</p>}
            <div className="group-card-actions">
                {btnState === "member" ? (
                    <Link className="group-card__action group-card__view-btn" href={`/groups/${group.id}`}>
                        View Group
                    </Link>
                ) : btnState === "pending" ? (
                    <button className="group-card__action group-card__request-sent-btn" disabled>
                        ✓ Request Sent
                    </button>
                ) : (
                    <button className="group-card__action group-card__send-request-btn" onClick={() => handleJoinRequest(group.id)}>
                        Send request
                    </button>

                )}
            </div>
        </div>
    )
} 