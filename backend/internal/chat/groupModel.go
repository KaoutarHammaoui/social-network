package chat

import "time"

type GroupMsg struct{
	ID int `json:"id"`
	GroupId int64 `json:"group_id"`
	SenderId int `json:"sender_id"`
	Content string `json:"content"`
	CreateAt time.Time `json:"created_at"`
}