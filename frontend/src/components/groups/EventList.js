import EventCard from "./EventCard";

export default function EventList({ groupId, events }) {
    if (events.length === 0) {
        return <p className="group-empty-text">No Events Yet.</p>
    }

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
