package groups

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
)

var ErrNotFound = errors.New("group not found")

// Repository is the only layer allowed to touch the database.
// Keep SQL here; nothing above this layer should import database/sql.
type Repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) CreateGroup(ctx context.Context, group *Group) error {
	const query = `
		INSERT INTO groups (
			creator_id,
			title,
			description,
			created_at
		) VALUES (?, ?, ?, ?)
	`

	result, err := r.db.ExecContext(
		ctx,
		query,
		group.CreatorID,
		group.Title,
		group.Description,
		group.CreatedAt,
	)
	if err != nil {
		return fmt.Errorf("groups: create group: %w", err)
	}

	id, err := result.LastInsertId()
	if err != nil {
		return err
	}

	group.ID = id

	return nil
}

func (r *Repository) GroupExists(title string) (bool, error) {
	query := `SELECT EXISTS(SELECT 1 FROM groups WHERE title = ? )`
	var existing bool
	err := r.db.QueryRow(query, title).Scan(&existing)
	if err != nil {
		return false, err
	}
	return existing, nil
}

func (r *Repository) ListGroups(ctx context.Context) ([]Group, error) {
	query := `SELECT id, creator_id, title, description, created_at 
			FROM groups
			ORDER BY created_at DESC`

	rows, err := r.db.QueryContext(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("groups: list groups: %w", err)
	}
	defer rows.Close()

	var groups []Group

	for rows.Next() {
		var group Group
		err := rows.Scan(
			&group.ID,
			&group.CreatorID,
			&group.Title,
			&group.Description,
			&group.CreatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("groups: scan group: %w", err)
		}
		groups = append(groups, group)
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("groups: iterate groups: %w", err)
	}

	return groups, nil
}

func (r *Repository) GetGroupByID(ctx context.Context, id string) (*Group, error) {
	query := `SELECT id, creator_id, title, description, created_at 
			FROM groups
			WHERE id = ?`

	var group Group
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&group.ID,
		&group.CreatorID,
		&group.Title,
		&group.Description,
		&group.CreatedAt,
	)

	if errors.Is(err, sql.ErrNoRows) {
		return nil, fmt.Errorf("groups: %w", ErrNotFound)
	}

	if err != nil {
		return nil, fmt.Errorf("groups: get group: %w", err)
	}

	return &group, nil
}

// CreateInvitation inserts a pending invitation. TODO: SQL + tables.
func (r *Repository) CreateInvitation(ctx context.Context, inv *Invitation) error {
	return ErrNotImplemented
}

// GetInvitationByID fetches one invitation. TODO: SQL + tables.
func (r *Repository) GetInvitationByID(ctx context.Context, id string) (*Invitation, error) {
	return nil, ErrNotImplemented
}

// ListInvitationsForUser fetches a user's invitations. TODO: SQL + tables.
func (r *Repository) ListInvitationsForUser(ctx context.Context, userID string) ([]Invitation, error) {
	return nil, ErrNotImplemented
}

// UpdateInvitationStatus sets accepted/refused. TODO: SQL + tables.
func (r *Repository) UpdateInvitationStatus(ctx context.Context, id, status string) error {
	return ErrNotImplemented
}

// CreateJoinRequest inserts a pending join request. TODO: SQL + tables.
func (r *Repository) CreateJoinRequest(ctx context.Context, req *JoinRequest) error {
	return ErrNotImplemented
}

// ListJoinRequestsForGroup fetches pending requests for a group. TODO: SQL + tables.
func (r *Repository) ListJoinRequestsForGroup(ctx context.Context, groupID string) ([]JoinRequest, error) {
	return nil, ErrNotImplemented
}

// GetJoinRequestByID fetches one join request. TODO: SQL + tables.
func (r *Repository) GetJoinRequestByID(ctx context.Context, id string) (*JoinRequest, error) {
	return nil, ErrNotImplemented
}

// UpdateJoinRequestStatus sets accepted/refused. TODO: SQL + tables.
func (r *Repository) UpdateJoinRequestStatus(ctx context.Context, id, status string) error {
	return ErrNotImplemented
}

// AddMember inserts a group membership. TODO: SQL + tables.
func (r *Repository) AddMember(ctx context.Context, member *Member) error {
	return ErrNotImplemented
}

// ListMembersForGroup fetches a group's members. TODO: SQL + tables.
func (r *Repository) ListMembersForGroup(ctx context.Context, groupID string) ([]Member, error) {
	return nil, ErrNotImplemented
}

// GetMember fetches one membership. TODO: SQL + tables.
func (r *Repository) GetMember(ctx context.Context, groupID, userID string) (*Member, error) {
	return nil, ErrNotImplemented
}

// CreateGroupPost inserts a group post. TODO: SQL + tables.
func (r *Repository) CreateGroupPost(ctx context.Context, post *GroupPost) error {
	return ErrNotImplemented
}

// ListGroupPosts fetches a group's posts. TODO: SQL + tables.
func (r *Repository) ListGroupPosts(ctx context.Context, groupID string) ([]GroupPost, error) {
	return nil, ErrNotImplemented
}

// GetGroupPostByID fetches one group post. TODO: SQL + tables.
func (r *Repository) GetGroupPostByID(ctx context.Context, groupID, postID string) (*GroupPost, error) {
	return nil, ErrNotImplemented
}

// CreateComment inserts a comment on a group post. TODO: SQL + tables.
func (r *Repository) CreateComment(ctx context.Context, comment *Comment) error {
	return ErrNotImplemented
}

// ListCommentsForPost fetches a post's comments. TODO: SQL + tables.
func (r *Repository) ListCommentsForPost(ctx context.Context, postID string) ([]Comment, error) {
	return nil, ErrNotImplemented
}

// CreateEvent inserts a group event. TODO: SQL + tables.
func (r *Repository) CreateEvent(ctx context.Context, event *Event) error {
	return ErrNotImplemented
}

// ListEventsForGroup fetches a group's events. TODO: SQL + tables.
func (r *Repository) ListEventsForGroup(ctx context.Context, groupID string) ([]Event, error) {
	return nil, ErrNotImplemented
}

// GetEventByID fetches one event. TODO: SQL + tables.
func (r *Repository) GetEventByID(ctx context.Context, groupID, eventID string) (*Event, error) {
	return nil, ErrNotImplemented
}

// UpsertEventResponse inserts or updates a user's response (GOING / NOT_GOING). TODO: SQL + tables.
func (r *Repository) UpsertEventResponse(ctx context.Context, resp *EventResponse) error {
	return ErrNotImplemented
}
