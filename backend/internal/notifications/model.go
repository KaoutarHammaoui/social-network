package notifications

import "time"

type NotifType string

const (
	Follow_request NotifType="follow_request"
	Group_invit NotifType="group_invitation"
	Group_join_req NotifType="group_join_request"
	Event NotifType="event"
)

type Notification struct{
	ID int `json:"id"`
	UserId int `json:"user_id"`
	Type NotifType `json:"type"`
	ReferenceID int64 `json:"reference_id"`
	IsRead bool `json:"is_read"`
	CreatedAt time.Time `json:"created_at"`
}