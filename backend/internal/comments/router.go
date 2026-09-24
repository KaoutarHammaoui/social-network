package comments

import (
	"database/sql"
	"net/http"
	mid "social/internal/middleware"
	"social/internal/posts"
	"social/internal/users"
)

func RegisterRoutes(mux *http.ServeMux, db *sql.DB) {
	commentRepo := NewCommentRepository(db)
	postRepo := posts.NewPostRepository(db)
	userRepo := users.NewUserRepository(db)

	commentSvc := NewCommentService(commentRepo, postRepo, userRepo)
	h := NewHandler(commentSvc)

	userService := users.NewService(userRepo)

	mux.Handle("/api/comments", mid.AuthMiddleware(userService, mid.UploadsMiddleware(http.HandlerFunc(h.CreateCommentHandler))))
	mux.Handle("/api/post/{id}/comments", mid.AuthMiddleware(userService, http.HandlerFunc(h.GetCommentsByPostId)))
}
