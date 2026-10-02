package groups

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
)

var ErrNotFound = errors.New("not found")

// Repository is the only layer allowed to touch the database.
// Keep SQL here; nothing above this layer should import database/sql.
type Repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) CreateGroup(ctx context.Context, group *Group) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("groups: begin transaction: %w", err)
	}
	defer tx.Rollback()

	const query = `
		INSERT INTO groups (
			creator_id,
			title,
			description,
			created_at
		) VALUES (?, ?, ?, ?)
	`

	result, err := tx.ExecContext(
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

	if _, err := tx.ExecContext(ctx, `INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)`, group.ID, group.CreatorID); err != nil {
		return fmt.Errorf("groups: add creator as member: %w", err)
	}

	if err := tx.Commit(); err != nil {
		return fmt.Errorf("groups: commit group creation: %w", err)
	}
	return nil
}

func (r *Repository) GroupExists(title string) (bool, error) {
	query := `SELECT EXISTS(SELECT 1 FROM groups WHERE LOWER(title) = LOWER(?))`
	var existing bool
	err := r.db.QueryRow(query, title).Scan(&existing)
	if err != nil {
		return false, err
	}
	return existing, nil
}

func (r *Repository) ListGroups(ctx context.Context, userID int64, limit, offset int) ([]Group, error) {
	query := `SELECT
					g.id,
					g.creator_id,
					g.title,
					g.description,
					g.created_at,
					CASE
						WHEN EXISTS (
							SELECT 1
							FROM group_members gm
							WHERE gm.group_id = g.id
							AND gm.user_id = ?
						) THEN 'member'

						WHEN EXISTS (
							SELECT 1
							FROM group_requests gr
							WHERE gr.group_id = g.id
							AND gr.user_id = ?
							AND gr.status = 'pending'
						) THEN 'pending'
						ELSE 'none'
					END AS membership_status

			FROM groups g
			ORDER BY g.created_at DESC
			LIMIT ? OFFSET ?`

	rows, err := r.db.QueryContext(ctx, query, userID, userID, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("groups: list groups: %w", err)
	}
	defer rows.Close()

	groups := make([]Group, 0)

	for rows.Next() {
		var group Group
		err := rows.Scan(
			&group.ID,
			&group.CreatorID,
			&group.Title,
			&group.Description,
			&group.CreatedAt,
			&group.MembershipStatus,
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

func (r *Repository) SearchGroups(ctx context.Context, search string, userID int64, limit, offset int) ([]Group, error) {
	query := `SELECT
				g.id,
				g.creator_id,
				g.title,
				g.description,
				g.created_at,
				CASE
					WHEN EXISTS (
						SELECT 1
						FROM group_members gm
						WHERE gm.group_id = g.id
						AND gm.user_id = ?
					) THEN 'member'

					WHEN EXISTS (
						SELECT 1
						FROM group_requests gr
						WHERE gr.group_id = g.id
						AND gr.user_id = ?
						AND gr.status = 'pending'
					) THEN 'pending'

					ELSE 'none'
				END AS membership_status
			FROM groups g
			WHERE g.title LIKE ?
			ORDER BY g.created_at DESC
			LIMIT ? OFFSET ?`

	rows, err := r.db.QueryContext(ctx, query, userID, userID, search+"%", limit, offset)
	if err != nil {
		return nil, fmt.Errorf("groups: search groups: %w", err)
	}
	defer rows.Close()

	groups := make([]Group, 0)
	for rows.Next() {
		var group Group

		err := rows.Scan(
			&group.ID,
			&group.CreatorID,
			&group.Title,
			&group.Description,
			&group.CreatedAt,
			&group.MembershipStatus,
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

func (r *Repository) ListMyGroups(ctx context.Context, userID int64, limit, offset int) ([]Group, error) {
	query := `SELECT g.id, g.creator_id, g.title, g.description, g.created_at
			FROM groups g
			INNER JOIN group_members gm ON gm.group_id = g.id
			WHERE gm.user_id = ?
			ORDER BY g.created_at DESC
			Limit ? offset ?`

	rows, err := r.db.QueryContext(ctx, query, userID, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("groups: list groups for user: %w", err)
	}
	defer rows.Close()

	groups := make([]Group, 0)
	for rows.Next() {
		var group Group
		group.MembershipStatus = "member"
		if err := rows.Scan(
			&group.ID,
			&group.CreatorID,
			&group.Title,
			&group.Description,
			&group.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("groups: scan group: %w", err)
		}
		groups = append(groups, group)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("groups: iterate groups: %w", err)
	}

	return groups, nil
}

func (r *Repository) GetGroupByID(ctx context.Context, id int64) (*Group, error) {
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
		return nil, fmt.Errorf("%w: group not found", ErrNotFound)
	}

	if err != nil {
		return nil, fmt.Errorf("groups: get group: %w", err)
	}

	return &group, nil
}
