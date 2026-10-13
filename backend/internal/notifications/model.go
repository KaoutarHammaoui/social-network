package notifications

import "time"

type NotifType string

const (
	FollowRequest    NotifType = "follow_request"
	NewFollower      NotifType = "new_follower"
	GroupInvitation  NotifType = "group_invitation"
	GroupJoinRequest NotifType = "group_join_request"
	Event            NotifType = "event"
)

type Notification struct {
	ID           int       `json:"id"`
	UserID       int       `json:"user_id"`
	Type         NotifType `json:"type"`
	ReferenceID  int64     `json:"reference_id"`
	IsRead       bool      `json:"is_read"`
	CreatedAt    time.Time `json:"created_at"`
	ActorID      int       `json:"actor_id,omitempty"`
	ActorName    string    `json:"actor_name,omitempty"`
	GroupID      int64     `json:"group_id,omitempty"`
	GroupName    string    `json:"group_name,omitempty"`
	ActionStatus string    `json:"action_status,omitempty"`
}
