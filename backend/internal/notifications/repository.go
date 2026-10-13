package notifications

import (
	"context"
	"database/sql"
)

type Repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) CreateNotification(ctx context.Context, userID int, nType NotifType, referenceID int64) (*Notification, error) {
	query := `INSERT INTO notifications (user_id, type, reference_id) VALUES (?, ?, ?)`
	res, err := r.db.ExecContext(ctx, query, userID, nType, referenceID)
	if err != nil {
		return nil, err
	}

	id, err := res.LastInsertId()
	if err != nil {
		return nil, err
	}

	return r.GetNotificationByID(ctx, int(id))
}

const notificationSelect = `
	SELECT n.id, n.user_id, n.type, n.reference_id, n.is_read, n.created_at,
		COALESCE(actor.id, 0),
		TRIM(COALESCE(actor.first_name, '') || ' ' || COALESCE(actor.last_name, '')),
		COALESCE(gr.group_id, gi.group_id, 0),
		COALESCE(g.title, ''),
		CASE
			WHEN n.type = 'follow_request' AND fr.id IS NOT NULL THEN 'pending'
			WHEN n.type = 'group_join_request' THEN COALESCE(gr.status, '')
			WHEN n.type = 'group_invitation' THEN COALESCE(gi.status, '')
			ELSE ''
		END
	FROM notifications n
	LEFT JOIN follow_requests fr ON n.type = 'follow_request' AND fr.id = n.reference_id
	LEFT JOIN group_requests gr ON n.type = 'group_join_request' AND gr.id = n.reference_id
	LEFT JOIN group_invitations gi ON n.type = 'group_invitation' AND gi.id = n.reference_id
	LEFT JOIN users actor ON actor.id = COALESCE(
		fr.sender_id,
		gr.user_id,
		gi.inviter_id,
		CASE WHEN n.type = 'new_follower' THEN n.reference_id END
	)
	LEFT JOIN groups g ON g.id = COALESCE(gr.group_id, gi.group_id)
`

func (r *Repository) GetNotificationByID(ctx context.Context, id int) (*Notification, error) {
	query := notificationSelect + ` WHERE n.id = ?`

	var n Notification
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&n.ID,
		&n.UserID,
		&n.Type,
		&n.ReferenceID,
		&n.IsRead,
		&n.CreatedAt,
		&n.ActorID,
		&n.ActorName,
		&n.GroupID,
		&n.GroupName,
		&n.ActionStatus,
	)
	if err != nil {
		return nil, err
	}
	return &n, nil
}

func (r *Repository) GetNotificationsForUser(ctx context.Context, userID, limit, offset int) ([]Notification, error) {
	query := notificationSelect + `
		WHERE n.user_id = ?
		ORDER BY n.created_at DESC, n.id DESC
		LIMIT ? OFFSET ?`
	rows, err := r.db.QueryContext(ctx, query, userID, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	notifs := make([]Notification, 0)
	for rows.Next() {
		var n Notification
		if err := rows.Scan(
			&n.ID,
			&n.UserID,
			&n.Type,
			&n.ReferenceID,
			&n.IsRead,
			&n.CreatedAt,
			&n.ActorID,
			&n.ActorName,
			&n.GroupID,
			&n.GroupName,
			&n.ActionStatus,
		); err != nil {
			return nil, err
		}
		notifs = append(notifs, n)
	}
	return notifs, rows.Err()
}

func (r *Repository) MarkAsRead(ctx context.Context, notificationID, userID int) error {
	query := `UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?`
	_, err := r.db.ExecContext(ctx, query, notificationID, userID)
	return err
}

func (r *Repository) MarkAllAsRead(ctx context.Context, userID int) error {
	_, err := r.db.ExecContext(ctx, `UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0`, userID)
	return err
}

func (r *Repository) GetUnreadCount(ctx context.Context, userID int) (int, error) {
	query := `SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = 0`
	var count int
	err := r.db.QueryRowContext(ctx, query, userID).Scan(&count)
	if err != nil {
		return 0, err
	}
	return count, nil
}
