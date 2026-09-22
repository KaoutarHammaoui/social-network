package posts

import (
	"database/sql"
	"net/http"

	"social/internal/users"
)

func RegisterRoutes(mux *http.ServeMux, db *sql.DB) {
	postRepo := NewPostRepository(db)
	userRepo := users.NewUserRepository(db)
	//userSvc := users.NewService(userRepo)
	postSvc := NewPostService(postRepo, userRepo)
	h := NewHandler(postSvc)

	mux.Handle("/api/posts", http.HandlerFunc(h.CreatePostHandler))
}
