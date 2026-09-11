package groups

import (
	"context"
)

// CreateEvent inserts a group event. TODO: SQL + tables.
func (r *Repository) CreateEvent(ctx context.Context, event *Event) error {
	return nil
}

// ListEventsForGroup fetches a group's events. TODO: SQL + tables.
func (r *Repository) ListEventsForGroup(ctx context.Context, groupID string) ([]Event, error) {
	return nil, nil
}

// GetEventByID fetches one event. TODO: SQL + tables.
func (r *Repository) GetEventByID(ctx context.Context, groupID, eventID string) (*Event, error) {
	return nil, nil
}

// UpsertEventResponse inserts or updates a user's response (GOING / NOT_GOING). TODO: SQL + tables.
func (r *Repository) UpsertEventResponse(ctx context.Context, resp *EventResponse) error {
	return nil
}
