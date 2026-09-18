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
	users   []int  `json:"users"`
}

type PostAllowedUsers struct {
	id        int
	postId    int
	userId    int
	createdAt time.Time
}
