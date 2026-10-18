package groups

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strings"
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

func (r *Repository) AddMember(ctx context.Context, tx *sql.Tx, member *Member) error {
	query := `INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)`
	var err error
	if tx == nil {
		_, err = r.db.ExecContext(ctx, query, member.GroupID, member.UserID)
	} else {
		_, err = tx.ExecContext(ctx, query, member.GroupID, member.UserID)
	}
	if err != nil {
		return fmt.Errorf("groups: add member: %w", err)
	}
	return nil
}

func (r *Repository) CreateInvitation(ctx context.Context, inv *Invitation) error {
	query := `
		INSERT INTO group_invitations (
			group_id,
			inviter_id,
			invited_user_id,
			status,
			created_at
		) VALUES (?, ?, ?, ?, ?)
	`

	result, err := r.db.ExecContext(
		ctx,
		query,
		inv.GroupID,
		inv.InviterID,
		inv.InviteeID,
		inv.Status,
		inv.CreatedAt,
	)
	if err != nil {
		return fmt.Errorf("groups: create invitation: %w", err)
	}

	id, err := result.LastInsertId()
	if err != nil {
		return fmt.Errorf("groups: create invitation id: %w", err)
	}
	inv.ID = id

	return nil
}

func (r *Repository) GetInvitationByID(ctx context.Context, id int64) (*Invitation, error) {
	query := `SELECT id, group_id, inviter_id, invited_user_id, status, created_at
			FROM group_invitations
			WHERE id = ?`

	var inv Invitation
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&inv.ID,
		&inv.GroupID,
		&inv.InviterID,
		&inv.InviteeID,
		&inv.Status,
		&inv.CreatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, fmt.Errorf("%w: invitation not found", ErrNotFound)
	}
	if err != nil {
		return nil, fmt.Errorf("groups: get invitation: %w", err)
	}
	return &inv, nil
}

func (r *Repository) HasPendingInvitation(ctx context.Context, groupID, inviteeID int64) (bool, error) {
	query := `SELECT EXISTS(SELECT 1 FROM group_invitations
			WHERE group_id = ? AND invited_user_id = ? AND status = ?)`
	var exists bool
	err := r.db.QueryRowContext(ctx, query, groupID, inviteeID, statusPending).Scan(&exists)
	if err != nil {
		return false, fmt.Errorf("groups: check pending invitation: %w", err)
	}
	return exists, nil
}

func (r *Repository) ListInvitationsForUser(ctx context.Context, userID int64) ([]Invitation, error) {
	query := `SELECT id, group_id, inviter_id, invited_user_id, status, created_at
			FROM group_invitations
			WHERE invited_user_id = ? AND status = ?
			ORDER BY created_at DESC`

	rows, err := r.db.QueryContext(ctx, query, userID, statusPending)
	if err != nil {
		return nil, fmt.Errorf("groups: list invitations: %w", err)
	}
	defer rows.Close()

	var invitations []Invitation
	for rows.Next() {
		var inv Invitation
		if err := rows.Scan(
			&inv.ID,
			&inv.GroupID,
			&inv.InviterID,
			&inv.InviteeID,
			&inv.Status,
			&inv.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("groups: scan invitation: %w", err)
		}
		invitations = append(invitations, inv)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("groups: iterate invitations: %w", err)
	}
	return invitations, nil
}

func (r *Repository) ResolvePendingInvitation(ctx context.Context, tx *sql.Tx, groupID, inviteeID int64) error {
	query := `UPDATE group_invitations SET status = ?
			WHERE group_id = ? AND invited_user_id = ? AND status = ?`
	var err error
	args := []any{statusAccepted, groupID, inviteeID, statusPending}
	if tx == nil {
		_, err = r.db.ExecContext(ctx, query, args...)
	} else {
		_, err = tx.ExecContext(ctx, query, args...)
	}
	if err != nil {
		return fmt.Errorf("groups: resolve pending invitation: %w", err)
	}
	return nil
}

func (r *Repository) UpdateInvitationStatus(ctx context.Context, tx *sql.Tx, id int64, status string) error {
	query := `UPDATE group_invitations SET status = ? WHERE id = ?`
	var err error
	if tx == nil {
		_, err = r.db.ExecContext(ctx, query, status, id)
	} else {
		_, err = tx.ExecContext(ctx, query, status, id)
	}
	if err != nil {
		return fmt.Errorf("groups: update invitation: %w", err)
	}
	return nil
}

func (r *Repository) CreateJoinRequest(ctx context.Context, req *JoinRequest) error {
	query := `
		INSERT INTO group_requests (
			group_id,
			user_id,
			status,
			created_at
		) VALUES (?, ?, ?, ?)
	`

	result, err := r.db.ExecContext(
		ctx,
		query,
		req.GroupID,
		req.UserID,
		req.Status,
		req.CreatedAt,
	)
	if err != nil {
		return fmt.Errorf("groups: create join request: %w", err)
	}

	id, err := result.LastInsertId()
	if err != nil {
		return fmt.Errorf("groups: create join request id: %w", err)
	}
	req.ID = id

	return nil
}

func (r *Repository) GetJoinRequestByID(ctx context.Context, id int64) (*JoinRequest, error) {
	query := `SELECT id, group_id, user_id, status, created_at
			FROM group_requests
			WHERE id = ?`

	var req JoinRequest
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&req.ID,
		&req.GroupID,
		&req.UserID,
		&req.Status,
		&req.CreatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, fmt.Errorf("%w: join request not found", ErrNotFound)
	}
	if err != nil {
		return nil, fmt.Errorf("groups: get join request: %w", err)
	}
	return &req, nil
}

func (r *Repository) HasPendingJoinRequest(ctx context.Context, groupID, userID int64) (bool, error) {
	query := `SELECT EXISTS(SELECT 1 FROM group_requests
			WHERE group_id = ? AND user_id = ? AND status = ?)`
	var exists bool
	err := r.db.QueryRowContext(ctx, query, groupID, userID, statusPending).Scan(&exists)
	if err != nil {
		return false, fmt.Errorf("groups: check pending join request: %w", err)
	}
	return exists, nil
}

func (r *Repository) ListJoinRequestsForGroup(ctx context.Context, groupID int64) ([]JoinRequest, error) {
	query := `SELECT id, group_id, user_id, status, created_at
			FROM group_requests
			WHERE group_id = ? AND status = ?
			ORDER BY created_at ASC`

	rows, err := r.db.QueryContext(ctx, query, groupID, statusPending)
	if err != nil {
		return nil, fmt.Errorf("groups: list join requests: %w", err)
	}
	defer rows.Close()

	var requests []JoinRequest
	for rows.Next() {
		var req JoinRequest
		if err := rows.Scan(
			&req.ID,
			&req.GroupID,
			&req.UserID,
			&req.Status,
			&req.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("groups: scan join request: %w", err)
		}
		requests = append(requests, req)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("groups: iterate join requests: %w", err)
	}
	return requests, nil
}

func (r *Repository) ResolvePendingJoinRequest(ctx context.Context, tx *sql.Tx, groupID, userID int64) error {
	query := `UPDATE group_requests SET status = ?
			WHERE group_id = ? AND user_id = ? AND status = ?`
	var err error
	args := []any{statusAccepted, groupID, userID, statusPending}
	if tx == nil {
		_, err = r.db.ExecContext(ctx, query, args...)
	} else {
		_, err = tx.ExecContext(ctx, query, args...)
	}
	if err != nil {
		return fmt.Errorf("groups: resolve pending join request: %w", err)
	}
	return nil
}

func (r *Repository) UpdateJoinRequestStatus(ctx context.Context, tx *sql.Tx, id int64, status string) error {
	query := `UPDATE group_requests SET status = ? WHERE id = ?`
	var err error
	if tx == nil {
		_, err = r.db.ExecContext(ctx, query, status, id)
	} else {
		_, err = tx.ExecContext(ctx, query, status, id)
	}
	if err != nil {
		return fmt.Errorf("groups: update join request: %w", err)
	}
	return nil
}

func userSearchFilter(rawQuery string) (condition, order string, args []any) {
	searchQuery := strings.Fields(rawQuery)

	switch len(searchQuery) {
	case 0:
		return "1 = 1", "ORDER BY u.id ASC", nil

	case 1:
		pattern1 := searchQuery[0] + "%"
		exact1 := searchQuery[0]

		condition = `(
			u.nickname LIKE LOWER(?) 
			OR
			LOWER(u.first_name) LIKE LOWER(?) 
			OR
			LOWER(u.last_name) LIKE LOWER(?)
		)`

		order = `ORDER BY 
		CASE 
			WHEN u.nickname=? THEN 1
			WHEN u.first_name=? THEN 2
			WHEN u.last_name=? THEN 3
			WHEN u.nickname LIKE ? THEN 4
			WHEN LOWER(u.first_name) LIKE LOWER(?) THEN 4
			WHEN LOWER(u.last_name) LIKE LOWER(?) THEN 4
			ELSE 5
		END,
		u.id ASC`

		args = []any{
			pattern1, // nickname condition
			pattern1, // first_name condition
			pattern1, // last_name condition
			exact1,   // exact nickname order
			exact1,   // exact first_name order
			exact1,   // exact last_name order
			pattern1, // like nickname order
			pattern1, // first_name like
			pattern1, // like last_name
		}

	case 2:
		pattern1 := searchQuery[0] + "%"
		pattern2 := searchQuery[1] + "%"
		exact1 := searchQuery[0]
		exact2 := searchQuery[1]

		condition = `(
			u.nickname LIKE LOWER(?) 
			OR 
			u.nickname LIKE LOWER(?)
			OR (
				LOWER(u.first_name) LIKE LOWER(?) 
				AND 
				LOWER(u.last_name) LIKE LOWER(?)
			)
			OR (
				LOWER(u.first_name) LIKE LOWER(?) 
				AND 
				LOWER(u.last_name) LIKE LOWER(?)
			)
		)`

		order = `ORDER BY 
		CASE 
			WHEN u.first_name=? AND u.last_name=? THEN 1
			WHEN u.last_name=? AND u.first_name=? THEN 2
			WHEN u.nickname=? THEN 3
			WHEN u.nickname=? THEN 3
			WHEN LOWER(u.nickname) LIKE LOWER(?) THEN 4
			WHEN LOWER(u.nickname) LIKE LOWER(?) THEN 4
			WHEN (
				LOWER(u.first_name) LIKE LOWER(?) 
				AND 
				LOWER(u.last_name) LIKE LOWER(?)
			) THEN 4
			WHEN (
				LOWER(u.first_name) LIKE LOWER(?) 
				AND 
				LOWER(u.last_name) LIKE LOWER(?)
			) THEN 4
			ELSE 5
		END,
		u.id ASC`

		args = []any{
			// nickname condition
			pattern1,
			pattern2,
			// name combination condition
			pattern1,
			pattern2,
			pattern2,
			pattern1,
			// ordering by exact
			exact1,
			exact2,
			exact2,
			exact1,
			exact1,
			exact2,
			// ordering by like
			pattern1,
			pattern2,
			pattern1,
			pattern2,
			pattern2,
			pattern1,
		}

	default:
		return "1 = 0", "ORDER BY u.id ASC", nil
	}

	return condition, order, args
}

func (r *Repository) ListMembersForGroup(ctx context.Context, groupID int64, search string, limit, offset int) ([]MemberResponse, error) {
	condition, order, searchArgs := userSearchFilter(search)

	query := `SELECT u.id, u.first_name, u.last_name, COALESCE(u.nickname, ''), COALESCE(u.avatar_path, '')
			FROM group_members gm
			INNER JOIN users u ON u.id = gm.user_id
			WHERE gm.group_id = ? AND ` + condition + `
			` + order + `
			LIMIT ? OFFSET ?`

	args := append([]any{groupID}, searchArgs...)
	args = append(args, limit, offset)

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("groups: list members: %w", err)
	}
	defer rows.Close()

	members := make([]MemberResponse, 0)
	for rows.Next() {
		var member MemberResponse
		if err := rows.Scan(&member.UserID, &member.FirstName, &member.LastName, &member.Nickname, &member.Avatar); err != nil {
			return nil, fmt.Errorf("groups: scan member: %w", err)
		}
		members = append(members, member)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("groups: iterate members: %w", err)
	}
	return members, nil
}

func (r *Repository) ListMemberIDs(ctx context.Context, groupID int64) ([]int64, error) {
	rows, err := r.db.QueryContext(ctx, `SELECT user_id FROM group_members WHERE group_id = ?`, groupID)
	if err != nil {
		return nil, fmt.Errorf("groups: list member ids: %w", err)
	}
	defer rows.Close()

	memberIDs := make([]int64, 0)
	for rows.Next() {
		var userID int64
		if err := rows.Scan(&userID); err != nil {
			return nil, fmt.Errorf("groups: scan member id: %w", err)
		}
		memberIDs = append(memberIDs, userID)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("groups: iterate member ids: %w", err)
	}
	return memberIDs, nil
}

func (r *Repository) ListNonMembers(ctx context.Context, groupID int64, search string, limit, offset int) ([]MemberResponse, error) {
	condition, order, searchArgs := userSearchFilter(search)

	query := `SELECT u.id, u.first_name, u.last_name, COALESCE(u.nickname, ''), COALESCE(u.avatar_path, ''),
			COALESCE((
				SELECT gi.status
				FROM group_invitations gi
				WHERE gi.group_id = ? AND gi.invited_user_id = u.id AND gi.status = ?
			), '')
			FROM users u
			WHERE NOT EXISTS (
					SELECT 1
					FROM group_members gm
					WHERE gm.group_id = ? AND gm.user_id = u.id
				)
				AND ` + condition + `
			` + order + `
			LIMIT ? OFFSET ?`

	args := []any{groupID, statusPending, groupID}
	args = append(args, searchArgs...)
	args = append(args, limit, offset)

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("groups: list non members: %w", err)
	}
	defer rows.Close()

	members := make([]MemberResponse, 0)
	for rows.Next() {
		var member MemberResponse
		if err := rows.Scan(&member.UserID, &member.FirstName, &member.LastName, &member.Nickname, &member.Avatar, &member.InvitationStatus); err != nil {
			return nil, fmt.Errorf("groups: scan non member: %w", err)
		}
		members = append(members, member)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("groups: iterate non members: %w", err)
	}
	return members, nil
}

func (r *Repository) GetMember(ctx context.Context, groupID, userID int64) (*MemberResponse, error) {
	query := `SELECT u.id, u.first_name, u.last_name, COALESCE(u.nickname, ''), COALESCE(u.avatar_path, '')
			FROM group_members gm
			INNER JOIN users u ON u.id = gm.user_id
			WHERE gm.group_id = ? AND gm.user_id = ?`

	var member MemberResponse
	err := r.db.QueryRowContext(ctx, query, groupID, userID).Scan(
		&member.UserID,
		&member.FirstName,
		&member.LastName,
		&member.Nickname,
		&member.Avatar,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, fmt.Errorf("%w: member not found", ErrNotFound)
	}
	if err != nil {
		return nil, fmt.Errorf("groups: get member: %w", err)
	}
	return &member, nil
}
