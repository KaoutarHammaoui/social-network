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

const eventCounts = `,
			(SELECT COUNT(*) FROM event_responses r WHERE r.event_id = e.id AND r.response = 'going') AS going_count,
			(SELECT COUNT(*) FROM event_responses r WHERE r.event_id = e.id AND r.response = 'not_going') AS not_going_count`

func (r *Repository) ListEventsForGroup(ctx context.Context, groupID, userID int64, limit, offset int) ([]Event, error) {
	query := `SELECT e.id, e.group_id, e.creator_id, u.first_name, u.last_name, COALESCE(u.nickname, ''), COALESCE(u.avatar_path, ''),
				e.title, e.description, e.event_datetime, e.created_at` + eventCounts + `,
				COALESCE((SELECT response FROM event_responses WHERE event_id = e.id AND user_id = ?), '')
			FROM events e
			JOIN users u ON u.id = e.creator_id
			WHERE e.group_id = ?
			ORDER BY e.created_at DESC, e.id DESC
			LIMIT ? OFFSET ?`

	rows, err := r.db.QueryContext(ctx, query, userID, groupID, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("groups: list events: %w", err)
	}
	defer rows.Close()

	events := make([]Event, 0)
	for rows.Next() {
		var event Event
		if err := rows.Scan(
			&event.ID,
			&event.GroupID,
			&event.CreatorID,
			&event.FirstName,
			&event.LastName,
			&event.Username,
			&event.AvatarPath,
			&event.Title,
			&event.Description,
			&event.EventAt,
			&event.CreatedAt,
			&event.GoingCount,
			&event.NotGoingCount,
			&event.MyResponse,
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

func (r *Repository) GetEventByID(ctx context.Context, groupID, eventID, userID int64) (*Event, error) {
	query := `SELECT e.id, e.group_id, e.creator_id, u.first_name, u.last_name, COALESCE(u.nickname, ''), COALESCE(u.avatar_path, ''),
				e.title, e.description, e.event_datetime, e.created_at` + eventCounts + `,
				COALESCE((SELECT response FROM event_responses WHERE event_id = e.id AND user_id = ?), '')
			FROM events e
			JOIN users u ON u.id = e.creator_id
			WHERE e.group_id = ? AND e.id = ?`

	var event Event
	err := r.db.QueryRowContext(ctx, query, userID, groupID, eventID).Scan(
		&event.ID,
		&event.GroupID,
		&event.CreatorID,
		&event.FirstName,
		&event.LastName,
		&event.Username,
		&event.AvatarPath,
		&event.Title,
		&event.Description,
		&event.EventAt,
		&event.CreatedAt,
		&event.GoingCount,
		&event.NotGoingCount,
		&event.MyResponse,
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
