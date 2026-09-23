package comments

import (
	"database/sql"
	"net/http"
	"social/internal/posts"
	"social/internal/users"
)

func RegisterRoutes(mux *http.ServeMux, db *sql.DB) {
	commentRepo := NewCommentRepository(db)
	postRepo := posts.NewPostRepository(db)
	userRepo := users.NewUserRepository(db)
	commentSvc := NewCommentService(commentRepo, postRepo, userRepo)
	h := NewHandler(commentSvc)
	mux.Handle("/api/posts", http.HandlerFunc(h.CreateCommentHandler))
	mux.Handle("/api/post/{id}/comments", http.HandlerFunc(h.GetCommentsByPostId))
}
