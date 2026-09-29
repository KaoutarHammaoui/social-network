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

            setEvents(data.slice(0, 10));
            setHasNext(data.length > 10);
        }

        fetchEvents();
    }, [groupId, page, refresh]);

    /* =========================================================
       GROUP EVENTS TAB PANEL
       ---------------------------------------------------------
       PRESENTATION ONLY. The fetch effect, its dependency array, the
       `getGroupEvents` call, the `!response.ok` early return, the slicing /
       `hasNext` logic, the `refresh` prop, `<EventList groupId events />` and
       both `setPage` handlers are all unchanged.

       WHAT CHANGED
       1. `className="group-events stack"` on the existing <section>.
       2. `.section__head` + `.section__title` around the existing <h2>, using
          the same shared section-heading treatment as the Posts tab - so
          switching tabs does not change the page's structure, only its content.
       3. `.pagination` on a new wrapper around the two existing buttons and
          the existing `<span> PAGE {page} </span>`, which gains
          `.pagination__page` so it reads as navigation metadata.
       ========================================================= */
    return (
        <section className="group-events stack">
            <div className="section__head">
                <h2 className="section__title">Events</h2>
            </div>

            <EventList groupId={groupId} events={events} />

            <nav className="pagination" aria-label="Events pagination">
                {page > 1 && (
                    <button
                        className="pagination__link"
                        onClick={() => setPage(page - 1)}
                    >
                        ← Previous
                    </button>
                )}

                <span className="pagination__page">PAGE {page}</span>

                {hasNext && (
                    <button
                        className="pagination__link"
                        onClick={() => setPage(page + 1)}
                    >
                        Next →
                    </button>
                )}
            </nav>
        </section>
    )
}
