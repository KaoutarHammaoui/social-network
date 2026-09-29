import EventCard from "./EventCard";

export default function EventList({ groupId, events }) {
    if (events.length === 0) {
        /* Empty state. The original early return is kept EXACTLY as it was -
            only a className was added so "No Events Yet." reads as a quiet
            placeholder panel instead of loose body copy. */
        return <p className="state-inline">No Events Yet.</p>
    }

    /* PRESENTATION ONLY. The `events.map(...)` loop, the `key`, and the
       `<EventCard key groupId event />` props are untouched. `stack` gives the
       cards consistent vertical rhythm. */
    return (
        <div className="events-container">
            {events.map((event) => (
                <EventCard
                    key={event.id}
                    groupId={groupId}
                    event={event}
                />
            ))}
        </div>
    )
}
