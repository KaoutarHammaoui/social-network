package users

import (
	"mime/multipart"
	"time"
)

type User struct {
	ID           int    `json:"id"`
	Email        string `json:"email"`
	PasswordHash string `json:"password_hash"`

	FirstName   string `json:"first_name"`
	LastName    string `json:"last_name"`
	DateOfBirth string `json:"date_of_birth"`

	AvatarURL string `json:"avatar_url"`
	Nickname  string `json:"nickname"`
	Gender    string `json:"gender"`
	AboutMe   string `json:"about_me"`
	IsPublic  bool   `json:"is_public"`
	CreatedAt string `json:"created_at"`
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
	Status     string `json:"status"` // "pending", "accepted", "rejected"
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

type RegisterRequest struct {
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

type ProfileResponse struct {
	ID          int    `json:"user_id"`
	FirstName   string `json:"first_name"`
	LastName    string `json:"last_name"`
	DateOfBirth string `json:"date_of_birth"`
	Nickname    string `json:"nickname"`
	Gender      string `json:"gender"`
	AboutMe     string `json:"about_me"`
	IsPublic    bool   `json:"is_public"`

	Avatar multipart.File `json:"avatar"`
}
