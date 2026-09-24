package posts

import (
	"database/sql"
	"net/http"
	mid "social/internal/middleware"
	"social/internal/users"
)

func RegisterRoutes(mux *http.ServeMux, db *sql.DB) {
	postRepo := NewPostRepository(db)
	postSvc := NewPostService(postRepo)
	h := NewHandler(postSvc)
	userRepo := users.NewUserRepository(db)
	userService := users.NewService(userRepo)

	mux.Handle("POST /api/posts", mid.AuthMiddleware(userService, mid.UploadsMiddleware(http.HandlerFunc(h.CreatePostHandler)))) //Validée
	mux.Handle("/api/posts/user/{id}", mid.AuthMiddleware(userService, http.HandlerFunc(h.GetPostsByUserId)))
	mux.Handle("GET /api/posts", mid.AuthMiddleware(userService, http.HandlerFunc(h.GetPostsFeed)))
}