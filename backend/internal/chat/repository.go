package chat

import (
	"context"
	"database/sql"
)

type Repositiry struct {
	db *sql.DB
}

func NewRepo(db *sql.DB) *Repositiry {
	return &Repositiry{db: db}
}

func (r *Repositiry) CreateMessage(senderID, receiverId int, content string) (*Message, error) {
	query := `INSERT INTO messages (sender_id,receiver_id,content) VALUES (?,?,?)`
	res, resErr := r.db.Exec(query, senderID, receiverId, content)
	if resErr != nil {
		return nil, resErr
	}
	InsertedId, err := res.LastInsertId()
	if err != nil {
		return nil, err
	}
	return r.GetMessageByID(int(InsertedId))
}

func (r *Repositiry) GetMessageByID(id int) (*Message, error) {
	var m Message
	query := `SELECT id, sender_id, receiver_id,content,is_read,created_at FROM messages WHERE id=?`

	resErr := r.db.QueryRow(query, id).Scan(&m.ID, &m.SenderId, &m.Receiver_id, &m.Content, &m.IsRead, &m.Created_at)
	if resErr != nil {
		return nil, resErr
	}
	return &m, nil
}

func (r *Repositiry) GetConversation(fstUser, ndUser, limit, offset int) ([]Message, error) {
	//THE WHERE CONDITION IS NOT DUPLICATED, TS JUST 2 CHECK BOTH USER 1 ADN USER2
	query := `
		SELECT id, sender_id, receiver_id, content, is_read, created_at
		FROM (
			SELECT id, sender_id, receiver_id, content, is_read, created_at
			FROM messages
			WHERE (sender_id = ? AND receiver_id = ?)
				OR (sender_id = ? AND receiver_id = ?)
			ORDER BY created_at DESC, id DESC
			LIMIT ? OFFSET ?
		)
		ORDER BY created_at ASC, id ASC`
	rows, resErr := r.db.Query(query, fstUser, ndUser, ndUser, fstUser, limit, offset)
	if resErr != nil {
		return nil, resErr
	}
	defer rows.Close()
	var conversation []Message
	for rows.Next() {
		var m Message
		if err := rows.Scan(&m.ID, &m.SenderId, &m.Receiver_id, &m.Content, &m.IsRead, &m.Created_at); err != nil {
			return nil, err
		}
		conversation = append(conversation, m)

	}
	return conversation, rows.Err()
}

func (r *Repositiry) HasConversation(ctx context.Context, fstUser, ndUser int) (bool, error) {
	query := `
		SELECT EXISTS (
			SELECT 1
			FROM messages
			WHERE (sender_id = ? AND receiver_id = ?)
				OR (sender_id = ? AND receiver_id = ?)
		)`
	var exists bool
	err := r.db.QueryRowContext(ctx, query, fstUser, ndUser, ndUser, fstUser).Scan(&exists)
	return exists, err
}

func (r *Repositiry) GetRecentConversations(ctx context.Context, userID, limit, offset int) ([]ConversationSummary, error) {
	query := `
		WITH conversation_users AS (
			SELECT receiver_id AS user_id
			FROM messages
			WHERE sender_id = ?
			UNION
			SELECT sender_id AS user_id
			FROM messages
			WHERE receiver_id = ?
			UNION
			SELECT following_id AS user_id
			FROM follows
			WHERE follower_id = ?
			UNION
			SELECT follower_id AS user_id
			FROM follows
			WHERE following_id = ?
		)
		SELECT
			u.id,
			u.first_name,
			u.last_name,
			COALESCE(u.nickname, ''),
			COALESCE(u.avatar_path, ''),
			COALESCE(latest.content, ''),
			COALESCE(latest.created_at, u.created_at),
			(
				SELECT COUNT(*)
				FROM messages unread
				WHERE unread.sender_id = u.id
					AND unread.receiver_id = ?
					AND unread.is_read = 0
			)
		FROM conversation_users peers
		JOIN users u ON u.id = peers.user_id
		LEFT JOIN messages latest ON latest.id = (
			SELECT m.id
			FROM messages m
			WHERE (m.sender_id = ? AND m.receiver_id = u.id)
				OR (m.sender_id = u.id AND m.receiver_id = ?)
			ORDER BY m.created_at DESC, m.id DESC
			LIMIT 1
		)
		ORDER BY COALESCE(latest.created_at, u.created_at) DESC, latest.id DESC
		LIMIT ? OFFSET ?`

	rows, err := r.db.QueryContext(ctx, query, userID, userID, userID, userID, userID, userID, userID, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	conversations := make([]ConversationSummary, 0)
	for rows.Next() {
		var conversation ConversationSummary
		if err := rows.Scan(
			&conversation.OtherUserID,
			&conversation.FirstName,
			&conversation.LastName,
			&conversation.Nickname,
			&conversation.Avatar,
			&conversation.LastMessage,
			&conversation.LastMessageAt,
			&conversation.UnreadCount,
		); err != nil {
			return nil, err
		}
		conversations = append(conversations, conversation)
	}
	return conversations, rows.Err()
}

func (r *Repositiry) MarkASREad(msgID int) error {
	query := `UPDATE messages SET is_read =1 WHERE id=?`
	_, err := r.db.Exec(query, msgID)

	return err
}

func (r *Repositiry) MarkConversationAsRead(ctx context.Context, userID, otherUserID int) error {
	query := `
		UPDATE messages
		SET is_read = 1
		WHERE sender_id = ? AND receiver_id = ? AND is_read = 0
	`
	_, err := r.db.ExecContext(ctx, query, otherUserID, userID)
	return err
}

func (r *Repositiry) GetUnreadMsgsCount(userId int) (int, error) {
	query := `SELECT COUNT(*) FROM messages WHERE receiver_id=? AND is_read=0`
	var count int
	CountErr := r.db.QueryRow(query, userId).Scan(&count)
	if CountErr != nil {
		return 0, CountErr
	}
	return count, nil
}
