package users

import (
	"mime/multipart"
	"time"
)

type User struct {
	ID           int    `json:"id"`
	Email        string `json:"email"`
	PasswordHash string `json:"-"`

	FirstName   string    `json:"first_name"`
	LastName    string    `json:"last_name"`
	DateOfBirth time.Time `json:"date_of_birth"`

	AvatarURL string    `json:"avatar"`
	Nickname  *string   `json:"nickname"` //
	Gender    string    `json:"gender"`
	AboutMe   string    `json:"about_me"`
	IsPublic  bool      `json:"is_public"`
	CreatedAt time.Time `json:"created_at"`
}

type UserBasic struct {
	ID int `json:"id"`

	FirstName string `json:"first_name"`
	LastName  string `json:"last_name"`

	AvatarURL string `json:"avatar"`
	Nickname  string `json:"nickname"`
}

type Session struct {
	ID        string    `json:"id"`
	UserID    int       `json:"user_id"`
	ExpiresAt time.Time `json:"expires_at"`
}

type FollowRequest struct {
	ID         int    `json:"id"`
	SenderID   int    `json:"sender_id"`
	ReceiverID int    `json:"receiver_id"`
	CreatedAt  string `json:"created_at"`
}

type Follow struct {
	FollowerID  int    `json:"follower_id"`
	FollowingID int    `json:"following_id"`
	CreatedAt   string `json:"created_at"`
}

// Requests

type LoginRequest struct {
	Identifier string `json:"identifier"`
	Password   string `json:"password"`
}

type RegisterUpdateRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`

	FirstName   string `json:"first_name"`
	LastName    string `json:"last_name"`
	DateOfBirth string `json:"date_of_birth"`
	Nickname    string `json:"nickname"`
	Gender      string `json:"gender"`
	AboutMe     string `json:"about_me"`
	IsPublic    bool   `json:"is_public"`

	Avatar       multipart.File        `json:"avatar"`
	AvatarHeader *multipart.FileHeader `json:"avatar_header"`
}

// Response
type Relationship struct {
	Following             bool `json:"following"`
	Followed              bool `json:"followed"`
	FollowRequestSent     bool `json:"follow_request_sent"`
	FollowRequestReceived bool `json:"follow_request_received"`
}

type ProfileResponse struct {
	ID        int    `json:"user_id"`
	FirstName string `json:"first_name"`
	LastName  string `json:"last_name"`
	AvatarURL string `json:"avatar"`
	Nickname  string `json:"nickname"`
	IsPublic  bool   `json:"is_public"`

	AboutMe     string    `json:"about_me"`
	DateOfBirth time.Time `json:"date_of_birth"`
	CreatedAt   time.Time `json:"created_at"`
	// Followings  []UserBasic `json:"followings"`
	// Followers   []UserBasic `json:"followers"`
	FollowingsCount int `json:"followings_count"`
	FollowersCount       int `json:"followers_count"`

	Gender string `json:"gender"`
	Email  string `json:"email"`

	Relation           Relationship `json:"relation"`
	CanViewFullProfile bool         `json:"can_view_full_profile"`
}

type UsersPaginationResponse struct {
	Users   []UserBasic
	HasMore bool
}
