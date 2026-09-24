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

	mux.Handle("/api/posts", mid.AuthMiddleware(userService, mid.UploadsMiddleware(http.HandlerFunc(h.CreatePostHandler))))
	mux.Handle("/api/{id}/posts", mid.AuthMiddleware(userService, http.HandlerFunc(h.GetPostsByUserId)))
	mux.Handle("/api/posts", mid.AuthMiddleware(userService, http.HandlerFunc(h.GetPostsFeed)))

}
