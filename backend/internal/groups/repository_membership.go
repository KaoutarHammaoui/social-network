package groups

import (
	"context"
	"fmt"
)

const (
	statusPending  = "pending"
	statusAccepted = "accepted"
	statusRefused  = "refused"
)

func (r *Repository) IsMember(ctx context.Context, groupID, userID int64) (bool, error) {
	query := `SELECT EXISTS(SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ?)`
	var exists bool
	if err := r.db.QueryRowContext(ctx, query, groupID, userID).Scan(&exists); err != nil {
		return false, fmt.Errorf("groups: check member: %w", err)
	}
	return exists, nil
}

func (r *Repository) AddMember(ctx context.Context, member *Member) error {
	query := `INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)`
	if _, err := r.db.ExecContext(ctx, query, member.GroupID, member.UserID); err != nil {
		return fmt.Errorf("groups: add member: %w", err)
	}
	return nil
}
