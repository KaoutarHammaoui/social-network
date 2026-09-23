package posts

import (
	"time"
)

type Post struct {
	Id        int
	UserId    int
	Title     string
	Content   string
	Image     string
	State     int
	CreatedAt time.Time
}

type PostRequest struct {
	Title   string `json:"title"`
	Content string `json:"content"`
	State   int    `json:"state"`
	Users   []int  `json:"users"`
}

type PostAllowedUsers struct {
	id        int
	postId    int
	userId    int
	createdAt time.Time
}

type PostResponse struct {
	Id        int       `json:"id"`
	Title     string    `json:"title"`
	Content   string    `json:"content"`
	State     int       `json:"state"`
	Image     string    `json:"image"`
	UserId    int       `json:"UserId"`
	NickName  string    `json:"nickName"`
	FirstName string    `json:"firstName"`
	LastName  string    `json:"lastName"`
	Avatar    string    `json : "avatar"`
	CreatedAt time.Time `json:"CreatedAt"`
}
