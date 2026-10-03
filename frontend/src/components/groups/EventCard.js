"use client";

import { getGroupEvent, respondToEvent } from "@/lib/api/client/groups";
import { useState } from "react";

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
        <article>
            <h3>{event.title}</h3>
            <p>{event.description}</p>
            <p>{new Date(event.eventAt * 1000).toLocaleString()}</p>
            <p>By {event.firstName}</p>
            <p>
                ✓ {event.goingCount} going
                {" · "}
                ✗ {event.notGoingCount} not going
            </p>

            {error && (
                <p>{error}</p>
            )}

            <button
                type="button"
                onClick={() => handleRespond("going")}
                disabled={loading}
            >
                {myResponse === "going" ? "✓ Going" : "Going"}
            </button>

            <button
                type="button"
                onClick={() => handleRespond("not_going")}
                disabled={loading}
            >
                {myResponse === "not_going" ? "✓ Not going" : "Not going"}
            </button>
        </article>
    )
}
