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

type CreatePostRequest struct {
	UserId  int    `json:"userId"`
	Title   string `json:"title"`
	Content string `json:"content"`
	State   int    `json:"state"`
	users   []int  `json:"users"`
}
