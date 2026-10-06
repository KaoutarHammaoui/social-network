"use client";

import { getGroupEvents } from "@/lib/api/client/groups";
import { useEffect, useState } from "react";
import EventList from "./EventList";

export default function GroupEvents({ groupId, refresh = 0 }) {
    const [events, setEvents] = useState([])
    const [page, setPage] = useState(1)
    const [hasNext, setHasNext] = useState(false)

    useEffect(() => {
        async function fetchEvents() {
            const response = await getGroupEvents(groupId, page);

            if (!response.ok) {
                setEvents([]);
                setHasNext(false);
                return;
            }

            const data = await response.json();

            setEvents(data.slice(0, 15));
            setHasNext(data.length > 15);
        }

        fetchEvents();
    }, [groupId, page, refresh]);

    return (
        <section className="group-events">

            <EventList groupId={groupId} events={events} />

            <div className="groups-pagination">
                {page > 1 ? (
                    <button className="group-page-btn" onClick={() => setPage(page - 1)}>
                        ← Previous
                    </button>
                ) : (
                    <button className="group-page-btn" disabled>
                        ← Previous
                    </button>
                )}

                <span className="pagination-page">Page {page}</span>

                {hasNext ? (
                    <button className="group-page-btn" onClick={() => setPage(page + 1)}>
                        Next →
                    </button>
                ) : (
                    <button className="group-page-btn" disabled>
                        Next →
                    </button>
                )}
            </div>
        </section>
    )
}
