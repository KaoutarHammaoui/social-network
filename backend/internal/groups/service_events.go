package groups

import (
	"context"
	"fmt"
	"strings"
	"time"

	"social/pkg/utils"
)

const (
	responseGoing    = "going"
	responseNotGoing = "not_going"
)

func (s *Service) CreateEvent(ctx context.Context, groupID int64, req CreateEventRequest) (*Event, error) {
	if _, err := s.requireMember(ctx, groupID); err != nil {
		return nil, err
	}

	req.Title = utils.CleanText(req.Title)
	req.Description = utils.CleanText(req.Description)
	if !IsValidTitle(req.Title) {
		return nil, fmt.Errorf("%w: invalid title", ErrInvalidInput)
	}
	if req.EventAt <= 0 {
		return nil, fmt.Errorf("%w: event date is required", ErrInvalidInput)
	}
	if req.EventAt <= time.Now().Unix() {
		return nil, fmt.Errorf("%w: event date must be in the future", ErrInvalidInput)
	}

	event := &Event{
		GroupID:     groupID,
		CreatorID:   userIDFromContext(ctx),
		Title:       req.Title,
		Description: req.Description,
		EventAt:     req.EventAt,
		CreatedAt:   time.Now().Unix(),
	}
	if err := s.repo.CreateEvent(ctx, event); err != nil {
		return nil, err
	}
	memberIDs, err := s.repo.ListMemberIDs(ctx, groupID)
	if err != nil {
		return nil, err
	}
	for _, memberID := range memberIDs {
		if memberID == event.CreatorID {
			continue
		}
		if err := s.createNotification(ctx, memberID, "event", event.ID); err != nil {
			return nil, err
		}
	}
	return event, nil
}

func (s *Service) ListEvents(ctx context.Context, groupID int64, page string) ([]Event, error) {
	if _, err := s.requireMember(ctx, groupID); err != nil {
		return nil, err
	}

	limit, offset, err := parsePagination(page)
	if err != nil {
		return nil, err
	}

	return s.repo.ListEventsForGroup(ctx, groupID, userIDFromContext(ctx), limit, offset)
}

func (s *Service) GetEvent(ctx context.Context, groupID, eventID int64) (*Event, error) {
	if _, err := s.requireMember(ctx, groupID); err != nil {
		return nil, err
	}
	return s.repo.GetEventByID(ctx, groupID, eventID, userIDFromContext(ctx))
}

func (s *Service) RespondToEvent(ctx context.Context, groupID, eventID int64, req RespondEventRequest) error {
	if _, err := s.requireMember(ctx, groupID); err != nil {
		return err
	}

	response := strings.ToLower(utils.CleanText(req.Response))
	if response != responseGoing && response != responseNotGoing {
		return fmt.Errorf("%w: response must be %q or %q", ErrInvalidInput, responseGoing, responseNotGoing)
	}

	if _, err := s.repo.GetEventByID(ctx, groupID, eventID, userIDFromContext(ctx)); err != nil {
		return err
	}

	return s.repo.UpsertEventResponse(ctx, &EventResponse{
		EventID:  eventID,
		UserID:   userIDFromContext(ctx),
		Response: response,
	})
}
