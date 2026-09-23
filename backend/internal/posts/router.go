package posts

import (
	"database/sql"
	"net/http"
)

func RegisterRoutes(mux *http.ServeMux, db *sql.DB) {
	postRepo := NewPostRepository(db)
	postSvc := NewPostService(postRepo)
	h := NewHandler(postSvc)

	mux.Handle("/api/posts", http.HandlerFunc(h.CreatePostHandler))
	mux.Handle("api/{id}/posts", http.HandlerFunc(h.GetPostsByUserId))
	mux.Handle("api/posts", http.HandlerFunc(h.GetPostsFeed))
}
