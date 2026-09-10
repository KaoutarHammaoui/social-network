package users

import (
	"database/sql"
	"net/http"

	mid "social/internal/middleware"
)

func RegisterRoutes(mux *http.ServeMux, db *sql.DB) {
	repo := NewUserRepository(db)
	svc := NewService(repo)
	h := NewHandler(svc)

	// Authentication routes
	mux.Handle("/api/auth/register", mid.UploadsMiddleware(http.HandlerFunc(h.Register)))// Upload middleware
	mux.HandleFunc("/api/auth/login", h.Login)
	mux.Handle("/api/auth/logout", mid.AuthMiddleware(svc,http.HandlerFunc(h.Logout)))// Auth middleware
	mux.Handle("/api/auth/me", mid.AuthMiddleware(svc,http.HandlerFunc(h.Me)))// Auth middleware

	// User routes
	mux.Handle("POST /api/users", mid.AuthMiddleware(svc,http.HandlerFunc(h.Create)))// Auth middleware
	mux.Handle("GET /api/users", mid.AuthMiddleware(svc,http.HandlerFunc(h.List)))// Auth middleware
	mux.Handle("GET /api/users/{id}", mid.AuthMiddleware(svc,http.HandlerFunc(h.GetProfile)))// Auth middleware
}
