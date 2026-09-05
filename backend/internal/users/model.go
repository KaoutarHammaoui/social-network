package users

type User struct {
	ID       int64  `json:"id"`
	Email    string `json:"email"`
	PasswordHash string `json:"password_hash"`

	FirstName string `json:"first_name"`
	LastName  string `json:"last_name"`
	DateOfBirth string `json:"date_of_birth"`

	AvatarURL string `json:"avatar_url"`
	Nickname  string `json:"nickname"`
	Gender    string `json:"gender"`
	AboutMe  string `json:"about_me"`
	IsPublic  bool   `json:"is_public"`
	CreatedAt string `json:"created_at"`
}

type Session struct {
	ID        string `json:"id"`
	UserID    int64  `json:"user_id"`
	ExpiresAt string `json:"expires_at"`
}

type FollowRequest struct {
	ID          int64  `json:"id"`
	SenderID  int64  `json:"sender_id"`
	ReceiverID  int64  `json:"receiver_id"`
	Status      string `json:"status"` // "pending", "accepted", "rejected"
	CreatedAt   string `json:"created_at"`
}

type Follow struct {
	FollowerID  int64  `json:"follower_id"`
	FollowingID int64  `json:"following_id"`
	CreatedAt   string `json:"created_at"`
}