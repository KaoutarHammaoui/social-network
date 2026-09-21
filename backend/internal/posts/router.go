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
}
