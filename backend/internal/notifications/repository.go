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

	return r.GetNotificationByID(int(id))
}

func (r *Repository) GetNotificationByID(id int) (*Notification, error) {
	query := `SELECT id, user_id, type, reference_id, is_read, created_at FROM notifications WHERE id = ?`

	var n Notification
	err := r.db.QueryRow(query, id).Scan(
		&n.ID, &n.UserId, &n.Type, &n.ReferenceID, &n.IsRead, &n.CreatedAt,
	)
	if err != nil {
		return nil, err
	}
	return &n, nil
}

func (r *Repository) GetNotificationsForUser(userID, limit, offset int) ([]Notification, error) {
	query := `
		SELECT id, user_id, type, reference_id, is_read, created_at
		FROM notifications
		WHERE user_id = ?
		ORDER BY created_at DESC
		LIMIT ? OFFSET ?
	`
	rows, err := r.db.Query(query, userID, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	notifs := make([]Notification, 0)
	for rows.Next() {
		var n Notification
		if err := rows.Scan(&n.ID, &n.UserId, &n.Type, &n.ReferenceID, &n.IsRead, &n.CreatedAt); err != nil {
			return nil, err
		}
		notifs = append(notifs, n)
	}
	return notifs, rows.Err()
}

func (r *Repository) MarkAsRead(notificationID int) error {
	query := `UPDATE notifications SET is_read = 1 WHERE id = ?`
	_, err := r.db.Exec(query, notificationID)
	return err
}

func (r *Repository) GetUnreadCount(userID int) (int, error) {
	query := `SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = 0`
	var count int
	err := r.db.QueryRow(query, userID).Scan(&count)
	if err != nil {
		return 0, err
	}
	return count, nil
}