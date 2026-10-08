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

type ConversationSummary struct {
	OtherUserID    int       `json:"other_user_id"`
	FirstName      string    `json:"first_name"`
	LastName       string    `json:"last_name"`
	Nickname       string    `json:"nickname"`
	Avatar         string    `json:"avatar"`
	LastMessage    string    `json:"last_message"`
	LastMessageAt  time.Time `json:"last_message_at"`
	UnreadCount    int       `json:"unread_count"`
}
