package groups

import "mime/multipart"

// Group mirrors the groups table
type Group struct {
	ID               int64  `json:"id"`
	CreatorID        int64  `json:"creatorId"`
	Title            string `json:"title"`
	Description      string `json:"description"`
	CreatedAt        int64  `json:"createdAt"`
	MembershipStatus string `json:"membershipStatus"`
}

// CreateGroupRequest is the request body for creating a group.
type CreateGroupRequest struct {
	Title       string `json:"title"`
	Description string `json:"description"`
}

// Invitation mirrors the group_invitations table.
type Invitation struct {
	ID        int64  `json:"id"`
	GroupID   int64  `json:"groupId"`
	InviterID int64  `json:"inviterId"`
	InviteeID int64  `json:"inviteeId"`
	Status    string `json:"status"`
	CreatedAt int64  `json:"createdAt"`
}

// InviteUserRequest is the request body for inviting a user.
type InviteUserRequest struct {
	UserID int64 `json:"userId"`
}

// JoinRequest mirrors the group_join_requests table.
type JoinRequest struct {
	ID        int64  `json:"id"`
	GroupID   int64  `json:"groupId"`
	UserID    int64  `json:"userId"`
	Status    string `json:"status"` // pending / accepted / refused
	CreatedAt int64  `json:"createdAt"`
}

// Member mirrors the group_members table.
type Member struct {
	GroupID int64 `json:"groupId"`
	UserID  int64 `json:"userId"`
}

type MemberResponse struct {
	UserID           int64  `json:"id"`
	FirstName        string `json:"first_name"`
	LastName         string `json:"last_name"`
	Nickname         string `json:"nickname"`
	Avatar           string `json:"avatar"`
	InvitationStatus string `json:"invitationStatus,omitempty"` // set for non-members with a pending invitation
}

// GroupPost mirrors the group_posts table.
type GroupPost struct {
	ID         int64  `json:"id"`
	GroupID    int64  `json:"groupId"`
	AuthorID   int64  `json:"authorId"`
	FirstName  string `json:"firstName"`
	LastName   string `json:"lastName"`
	Username   string `json:"username"`
	AvatarPath string `json:"avatarPath"`
	Title      string `json:"title"`
	Content    string `json:"content"`
	ImagePath  string `json:"imagePath"`
	CreatedAt  int64  `json:"createdAt"`
}

// CreateGroupPostRequest is the request body for creating a group post.
type CreateGroupPostRequest struct {
	Title   string
	Content string

	Image       multipart.File
	ImageHeader *multipart.FileHeader
}

// Comment mirrors the group_post_comments table.
type Comment struct {
	ID         int64  `json:"id"`
	PostID     int64  `json:"postId"`
	AuthorID   int64  `json:"authorId"`
	FirstName  string `json:"firstName"`
	LastName   string `json:"lastName"`
	Username   string `json:"username"`
	AvatarPath string `json:"avatarPath"`
	Content    string `json:"content"`
	ImagePath  string `json:"imagePath"`
	CreatedAt  int64  `json:"createdAt"`
}

// CreateCommentRequest is the request body for commenting on a group post.
type CreateCommentRequest struct {
	Content string

	Image       multipart.File
	ImageHeader *multipart.FileHeader
}

// Event mirrors the group_events table.
type Event struct {
	ID          int64  `json:"id"`
	GroupID     int64  `json:"groupId"`
	CreatorID   int64  `json:"creatorId"`
	FirstName   string `json:"firstName"`
	LastName    string `json:"lastName"`
	Username    string `json:"username"`
	AvatarPath  string `json:"avatarPath"`
	Title       string `json:"title"`
	Description string `json:"description"`
	EventAt     int64  `json:"eventAt"` // unix seconds
	CreatedAt   int64  `json:"createdAt"`
	// Vote counts, counted from the event_responses table.
	GoingCount    int    `json:"goingCount"`
	NotGoingCount int    `json:"notGoingCount"`
	MyResponse    string `json:"myResponse,omitempty"`
}

// CreateEventRequest is the request body for creating a group event.
type CreateEventRequest struct {
	Title       string `json:"title"`
	Description string `json:"description"`
	EventAt     int64  `json:"eventAt"`
}

// EventResponse mirrors the group_event_responses table.
type EventResponse struct {
	EventID  int64  `json:"eventId"`
	UserID   int64  `json:"userId"`
	Response string `json:"response"`
}

// RespondEventRequest is the request body for responding to an event.
type RespondEventRequest struct {
	Response string `json:"response"`
}
