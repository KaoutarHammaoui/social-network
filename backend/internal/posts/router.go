package posts

import (
	"database/sql"
	"net/http"
	"social/internal/middleware"
)

func RegisterRoutes(mux *http.ServeMux, db *sql.DB, authentification func(http.Handler) http.Handler) {
	postRepo := NewPostRepository(db)
	postSvc := NewPostService(postRepo)
	h := NewHandler(postSvc)

	mux.Handle("POST /api/posts", authentification(middleware.UploadsMiddleware(http.HandlerFunc(h.CreatePostHandler))))
	mux.Handle("GET /api/posts/user/{id}", authentification(http.HandlerFunc(h.GetPostsByUserId)))
	mux.Handle("GET /api/posts", authentification(http.HandlerFunc(h.GetPostsFeed)))
	mux.Handle("GET /api/posts/account/{id}", authentification(http.HandlerFunc(h.GetPostsAccount)))
}
