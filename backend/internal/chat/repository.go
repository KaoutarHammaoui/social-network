package chat

import (
	"database/sql"
)

type Repositiry struct {
	db *sql.DB
}

func NewRepo(db *sql.DB) *Repositiry {
	return &Repositiry{db: db}
}

func (r *Repositiry) CreateMessage(senderID, receiverId int, content string) (*Message, error) {
	query := `INSERT INTO messages (sender_id,receiver_id,content) VALUES (?,?,?,?)`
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
	query := `SELECT (id, sender_id, receiver_id,content,created_at) FROM messages WHERE id=?`

	resErr := r.db.QueryRow(query, id).Scan(&m.ID, &m.SenderId, &m.Receiver_id, &m.Content, &m.Created_at)
	if resErr != nil {
		return nil, resErr
	}
	return &m, nil
}
