"use client";

import { getGroupEvents } from "@/lib/api/client/groups";
import { useEffect, useState } from "react";
import CreateEventForm from "./CreateEventForm";
import EventList from "./EventList";

export default function GroupEvents({ groupId }) {
    const [events, setEvents] = useState([])
    const [page, setPage] = useState(1)
    const [hasNext, setHasNext] = useState(false)
    const [showForm, setShowForm] = useState(false)
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        async function fetchEvents() {
            const response = await getGroupEvents(groupId, page);

            if (!response.ok) {
                setEvents([]);
                setHasNext(false);
                return;
            }

            const data = await response.json();

            setEvents(data.slice(0, 10));
            setHasNext(data.length > 10);
        }

        fetchEvents();
    }, [groupId, page, refresh]);

    function handleCreated() {
        setShowForm(false);
        setPage(1);
        setRefresh(refresh + 1);
    }

    return (
        <section>
            <h2>Events</h2>

            {showForm ? (
                <CreateEventForm
                    groupId={groupId}
                    onCancel={() => setShowForm(false)}
                    onCreated={handleCreated}
                />
            ) : (
                <button onClick={() => setShowForm(true)}>
                    Create Event
                </button>
            )}

            <EventList groupId={groupId} events={events} />

            {page > 1 && (
                <button onClick={() => setPage(page - 1)}>
                    ← Previous
                </button>
            )}

            <span> PAGE {page} </span>

            {hasNext && (
                <button onClick={() => setPage(page + 1)}>
                    Next →
                </button>
            )}
        </section>
    )
}
