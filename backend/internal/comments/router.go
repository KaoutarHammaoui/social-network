package comments

import (
	"database/sql"
	"net/http"
	"social/internal/middleware"
	"social/internal/posts"
	"social/internal/users"
)

func RegisterRoutes(mux *http.ServeMux, db *sql.DB, Authentification func(http.Handler) http.Handler) {
	commentRepo := NewCommentRepository(db)
	postRepo := posts.NewPostRepository(db)
	userRepo := users.NewUserRepository(db)

	commentSvc := NewCommentService(commentRepo, postRepo, userRepo)
	h := NewHandler(commentSvc)

	mux.Handle("POST /api/comments", Authentification(middleware.UploadsMiddleware(http.HandlerFunc(h.CreateCommentHandler))))
	mux.Handle("GET /api/post/{id}/comments", Authentification(http.HandlerFunc(h.GetCommentsByPostId)))
	mux.Handle("GET /api/comments/length/{postId}", Authentification(http.HandlerFunc(h.GetCommentsLengthByPostId)))
}
