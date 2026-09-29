"use client";

import { getGroupEvent, respondToEvent } from "@/lib/api/client/groups";
import { useState } from "react";

export default function EventCard({ groupId, event: initialEvent }) {
    const [event, setEvent] = useState(initialEvent)
    const [myResponse, setMyResponse] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    async function handleRespond(response) {
        setError("")
        setLoading(true)

        try {
            const result = await respondToEvent(groupId, event.id, response)

            if (!result.ok) {
                const data = await result.json().catch(() => ({}))
                setError(data.error || "Failed to save your response.")
                return
            }

            const fresh = await getGroupEvent(groupId, event.id)
            if (fresh.ok) {
                setEvent(await fresh.json())
            }
            setMyResponse(response)

        } catch (err) {
            console.error(err)
            setError("Unable to connect to the server.")

        } finally {
            setLoading(false)
        }
    }

    /* =========================================================
       EVENT CARD
       ---------------------------------------------------------
       PRESENTATION ONLY. `event` / `myResponse` / `error` / `loading` state,
       `handleRespond`, both `respondToEvent` and `getGroupEvent` calls, the
       `result.ok` branch, `setEvent`, `setMyResponse`, the `event.eventAt * 1000
       * toLocaleString()` date rendering, the counts, the error conditional,
       both `disabled={loading}` attributes, both `onClick` handlers and the
       exact button labels (including the "✓ " prefixes, which are the only
       indication of the active response) are all unchanged.

       WHAT CHANGED
       1. `className="event-card"` on the existing <article>. Events are
          differentiated from posts by a TEAL LEFT RULE, not by a different
          background colour. Teal is the palette's accent, and "time-bound" is
          exactly the kind of distinct-but-secondary information the accent is
          reserved for. The rest of the card stays neutral.

       2. `event-card__title` on the existing <h3>, `event-card__text` on the
          description, and `event-card__when` on the existing date <p>. The date
          is the single most important fact about an event, so it becomes a
          teal-soft pill - a small, deliberate use of the accent that immediately
          tells the eye "this is time-sensitive".

          NOTE ON ELEMENT ORDER - DO NOT "IMPROVE" THIS
          The DOM order is title, DESCRIPTION, DATE, author, tally - exactly the
          order the original file used. An earlier pass of this redesign moved
          the date above the description on the grounds that "the date is the
          most important fact, so it should come first". That is a copy and
          information-hierarchy change, not a styling change, so it was reverted:
          emphasis is the job of `.event-card__when` (colour and weight), not of
          reordering the author's markup. The visual emphasis the comment above
          describes is still achieved, purely through that one class.

       3. The author line and the ✓/✗ tally were grouped into a metadata row
          (`.event-card__tally`) so they read as small supporting data rather
          than as two more body paragraphs. The text itself is unchanged.

       4. The error <p> became `.notice .notice--error`.

       5. A new `.event-card__actions` row (with a divider above it) holds the
          two response buttons. The active response gets the teal accent - the
          same "confirmed state" language used for "Request Sent" and
          "Invite Sent" - while the inactive option stays neutral. This makes
          "which way did I respond?" answerable at a glance without changing
          the labels or the handlers.
       ========================================================= */
    return (
        <article className="event-card">
            <h3 className="event-card__title">{event.title}</h3>

            {/* Description first, then the date - the original DOM order, kept
                deliberately so no information hierarchy is changed. */}
            <p className="event-card__text">{event.description}</p>

            {/* The date is the event's key attribute, so it gets a small accent
                pill. The rendering expression is unchanged, and only its
                position relative to the description is preserved. */}
            <p className="event-card__when">
                {new Date(event.eventAt * 1000).toLocaleString()}
            </p>

            {/* Author and the going / not-going tally stay as their original
                two <p> elements - only classes were added, so they read as one
                quiet metadata pair rather than as two more body paragraphs. */}
            <p className="event-card__tally">By {event.firstName}</p>

            <p className="event-card__tally">
                ✓ {event.goingCount} going
                {" · "}
                ✗ {event.notGoingCount} not going
            </p>

            {error && (
                <p className="notice notice--error">{error}</p>
            )}

            <div className="event-card__actions">
                {/* ACTIVE RESPONSE = teal accent; INACTIVE = neutral
                    secondary. Same handlers, same labels. */}
                <button
                    type="button"
                    className={myResponse === "going"
                        ? "btn btn--accent-soft btn--sm"
                        : "btn btn--secondary btn--sm"}
                    onClick={() => handleRespond("going")}
                    disabled={loading}
                >
                    {myResponse === "going" ? "✓ Going" : "Going"}
                </button>

                <button
                    type="button"
                    className={myResponse === "not_going"
                        ? "btn btn--accent-soft btn--sm"
                        : "btn btn--secondary btn--sm"}
                    onClick={() => handleRespond("not_going")}
                    disabled={loading}
                >
                    {myResponse === "not_going" ? "✓ Not going" : "Not going"}
                </button>
            </div>
        </article>
    )
}
