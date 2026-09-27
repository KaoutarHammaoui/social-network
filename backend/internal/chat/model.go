package chat

import "time"

type Message struct {
	ID          int       `json:"id"`
	SenderId    int       `json:"sender_id"`
	Receiver_id int       `json:"receiver_id"`
	Content     string    `json:"content"`
	IsRead      bool      `json:"is_read"`
	Created_at  time.Time `json:"created_at"`
}
