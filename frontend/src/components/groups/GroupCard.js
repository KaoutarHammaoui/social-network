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

    /* =========================================================
       GROUP CARD
       ---------------------------------------------------------
       PRESENTATION ONLY. `handleJoinRequest`, the `error` / `btnState` state,
       the `requestToJoin` call, the 3-way `btnState` ternary, all `href`
       values, the `disabled` attribute, every `onClick` and the original
       `group-card` class are all unchanged.

       WHAT CHANGED
       1. Added `group-card__head` (a new wrapper holding the monogram tile and
          the title) and `group-card__tile`. The tile is a purely visual
          monogram derived from the existing `group.title` - the first
          character only. It gives each group a recognisable identity without
          needing cover art, and stops the card from being a wall of text.
       2. `group-card__title` on the existing <h2> and `group-card__text` on
          the description paragraph.
       3. The error paragraph became `.notice .notice--error` - a contained
          inline notice rather than a loose red sentence.
       4. A new `.group-card__actions` row groups the single action, with a
          divider above it. `margin-top: auto` pushes it to the card's bottom
          edge, so buttons line up across a row of cards of differing text
          lengths.
       5. Button weights follow the button hierarchy: the "View Group" link is
          the primary way into a group you belong to, so it is a small primary
          button; "Send request" is a secondary button; the disabled
          "Request Sent" state uses the teal accent-soft treatment, because a
          confirmed/pending state is exactly what the accent colour is
          reserved for in this palette.

       WHY CARDS STAY NEUTRAL
       The card surface is white with a hairline border. Only the action and
       the monogram tile carry colour, so a grid of groups reads as a calm list
       of options rather than as a wall of competing boxes.
       ========================================================= */
    return (
        <div className="group-card">
            <div className="group-card__head">
                {/* Monogram tile. `aria-hidden` so the initial is not read out
                    as text - the full title follows immediately. */}
                <span className="group-card__tile" aria-hidden="true">
                    {group.title ? group.title.charAt(0) : "G"}
                </span>
                <h2 className="group-card__title">{group.title}</h2>
            </div>

            <p className="group-card__text">{group.description}</p>

            {error && <p className="notice notice--error">{error}</p>}

            <div className="group-card__actions">
                {btnState === "member" ? (
                    <Link
                        className="btn btn--primary btn--sm"
                        href={`/groups/${group.id}`}
                    >
                        View Group
                    </Link>
                ) : btnState === "pending" ? (
                    /* Pending = a confirmed state, so the teal accent-soft
                       button is used instead of primary navy. */
                    <button className="btn btn--accent-soft btn--sm" disabled>
                        ✓ Request Sent
                    </button>
                ) : (
                    <button
                        className="btn btn--secondary btn--sm"
                        onClick={() => handleJoinRequest(group.id)}
                    >
                        Send request
                    </button>
                )}
            </div>
        </div>
    )
}
