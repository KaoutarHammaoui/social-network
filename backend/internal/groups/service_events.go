package groups

import (
	"context"
)

// CreateEvent covers POST /api/groups/{id}/events.
func (s *Service) CreateEvent(ctx context.Context, groupID string, req CreateEventRequest) (*Event, error) {
	return nil, ErrNotImplemented
}

// ListEvents covers GET /api/groups/{id}/events.
func (s *Service) ListEvents(ctx context.Context, groupID string) ([]Event, error) {
	return nil, ErrNotImplemented
}

// GetEvent covers GET /api/groups/{id}/events/{eventId}.
func (s *Service) GetEvent(ctx context.Context, groupID, eventID string) (*Event, error) {
	return nil, ErrNotImplemented
}

// RespondToEvent covers POST /api/groups/{id}/events/{eventId}/response.
func (s *Service) RespondToEvent(ctx context.Context, groupID, eventID string, req RespondEventRequest) error {
	return ErrNotImplemented
}
