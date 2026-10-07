package comments

import "time"

type Comment struct {
	Id        int
	PostId    int
	UserId    int
	Content   string
	Image     string
	CreatedAt time.Time
}

type CommentRequest struct {
	PostId  int    "json:`postId`"
	Content string "json:`content`"
}

type CommentResponse struct {
	Id        int       `json:"id"`
	PostId    int       `json:"postId"`
	UserId    int       `json:"userId"`
	NickName  string    `json:"nickName"`
	FirstName string    `json:"firstName"`
	LastName  string    `json:"lastName"`
	Avatar    string    `json:"avatar"`
	Content   string    `json:"content"`
	Image     string    `json:"image"`
	CreatedAt time.Time `json:"createdAt"`
}

