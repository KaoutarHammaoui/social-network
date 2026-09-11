package groups

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
)

func (r *Repository) CreateEvent(ctx context.Context, event *Event) error {
	query := `
		INSERT INTO events (
			group_id,
			creator_id,
			title,
			description,
			event_datetime,
			created_at
		) VALUES (?, ?, ?, ?, ?, ?)
	`

	result, err := r.db.ExecContext(
		ctx,
		query,
		event.GroupID,
		event.CreatorID,
		event.Title,
		event.Description,
		event.EventAt,
		event.CreatedAt,
	)
	if err != nil {
		return fmt.Errorf("groups: create event: %w", err)
	}

	id, err := result.LastInsertId()
	if err != nil {
		return fmt.Errorf("groups: create event id: %w", err)
	}
	event.ID = id

	return nil
}

func (r *Repository) ListEventsForGroup(ctx context.Context, groupID int64) ([]Event, error) {
	query := `SELECT id, group_id, creator_id, title, description, event_datetime, created_at
			FROM events
			WHERE group_id = ?
			ORDER BY event_datetime ASC`

	rows, err := r.db.QueryContext(ctx, query, groupID)
	if err != nil {
		return nil, fmt.Errorf("groups: list events: %w", err)
	}
	defer rows.Close()

	var events []Event
	for rows.Next() {
		var event Event
		if err := rows.Scan(
			&event.ID,
			&event.GroupID,
			&event.CreatorID,
			&event.Title,
			&event.Description,
			&event.EventAt,
			&event.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("groups: scan event: %w", err)
		}
		events = append(events, event)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("groups: iterate events: %w", err)
	}
	return events, nil
}

func (r *Repository) GetEventByID(ctx context.Context, groupID, eventID int64) (*Event, error) {
	query := `SELECT id, group_id, creator_id, title, description, event_datetime, created_at
			FROM events
			WHERE group_id = ? AND id = ?`

	var event Event
	err := r.db.QueryRowContext(ctx, query, groupID, eventID).Scan(
		&event.ID,
		&event.GroupID,
		&event.CreatorID,
		&event.Title,
		&event.Description,
		&event.EventAt,
		&event.CreatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, fmt.Errorf("%w: event not found", ErrNotFound)
	}
	if err != nil {
		return nil, fmt.Errorf("groups: get event: %w", err)
	}
	return &event, nil
}

func (r *Repository) UpsertEventResponse(ctx context.Context, resp *EventResponse) error {
	query := `
		INSERT INTO event_responses (event_id, user_id, response)
		VALUES (?, ?, ?)
		ON CONFLICT(event_id, user_id)
		DO UPDATE SET response = excluded.response
	`

	if _, err := r.db.ExecContext(ctx, query, resp.EventID, resp.UserID, resp.Response); err != nil {
		return fmt.Errorf("groups: upsert event response: %w", err)
	}
	return nil
}