"use client";

import Link from "next/link"
import { useState } from "react";
import GroupMembers from "./GroupMembers";
import Modal from "../Modal";

export default function GroupHearder({ group }) {
    const [showMembers, setShowMembers] = useState(false)
    return (
        /* =========================================================
           GROUP DETAIL HEADER
           ---------------------------------------------------------
           PRESENTATION ONLY. `showMembers`, `setShowMembers`, the
           `onClick={() => setShowMembers(true)}` handler, the <Link href>, the
           <Modal> `open` / `onClose` / `title` props and the
           `<GroupMembers groupId={group.id} />` props are all unchanged.

           WHAT CHANGED
           Added `group-header`, `group-header__back`, `group-header__title`,
           `group-header__text` and `group-header__actions`.

           WHY THIS ORDER OF ATTENTION
           Back link (tertiary, small, uppercase, muted) -> group title
           (strongest text on the page) -> description (body) -> Members
           action. Putting the back link in the tertiary style is what makes it
           obvious it is a way *out* of this view rather than a primary action.
           The action row is separated by a hairline so the header reads as
           "identity" above and "controls" below.
           ========================================================= */
        <div className="group-header">
            <Link href="/groups" className="group-header__back">
                ← Back to Groups
            </Link>

            <h1 className="group-header__title">{group.title}</h1>
            <p className="group-header__text">{group.description}</p>

            <div className="group-header__actions">
                <button
                    type="button"
                    className="btn btn--secondary"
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
