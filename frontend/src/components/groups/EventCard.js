"use client";

import { getGroupEvent, respondToEvent } from "@/lib/api/client/groups";
import { useState } from "react";
import PostCommentHeader from "./PostCommentHeader";

export default function EventCard({ groupId, event: initialEvent }) {
    const [event, setEvent] = useState(initialEvent)
    const [myResponse, setMyResponse] = useState(initialEvent.myResponse || "")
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

            setMyResponse(response)
            const fresh = await getGroupEvent(groupId, event.id)
            if (fresh.ok) {
                const updatedEvent = await fresh.json()
                setEvent(updatedEvent)
                setMyResponse(updatedEvent.myResponse || "")
            }

        } catch (err) {
            console.error(err)
            setError("Unable to connect to the server.")

        } finally {
            setLoading(false)
        }
    }

    return (
        <article className="event-card">
            <PostCommentHeader item={event} />
            <h3 className="event-card-title">{event.title}</h3>
            <p className="event-card-desc">{event.description}</p>

            <div className="event-card-meta">
                <span>🗓 {new Date(event.eventAt * 1000).toLocaleString()}</span>
            </div>

            <p className="event-card-counts">
                ✓ {event.goingCount} going
                {" · "}
                ✗ {event.notGoingCount} not going
            </p>

            {error && (
                <div className="error-form" role="alert">{error}</div>
            )}

            <div className="event-card-actions">
                <button
                    className={`groups-secondary-btn event-card-btn ${myResponse === "going" ? "active" : ""}`}
                    type="button"
                    onClick={() => handleRespond("going")}
                    disabled={loading || myResponse === "going"}
                >
                    {myResponse === "going" ? "✓ Going" : "Going"}
                </button>

                <button
                    className={`groups-secondary-btn event-card-btn ${myResponse === "not_going" ? "active" : ""}`}
                    type="button"
                    onClick={() => handleRespond("not_going")}
                    disabled={loading || myResponse === "not_going"}
                >
                    {myResponse === "not_going" ? "✓ Not going" : "Not going"}
                </button>
            </div>
        </article>
    )
}
