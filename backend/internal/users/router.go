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
	mux.Handle("/api/auth/register", mid.CORSMiddleware(mid.UploadsMiddleware(http.HandlerFunc(h.Register)))) // Upload middleware
	mux.Handle("/api/auth/login", mid.CORSMiddleware(http.HandlerFunc(h.Login)))
	mux.Handle("/api/auth/logout", mid.CORSMiddleware(mid.AuthMiddleware(svc, http.HandlerFunc(h.Logout)))) // Auth middleware
	mux.Handle("/api/auth/me", mid.CORSMiddleware(mid.AuthMiddleware(svc, http.HandlerFunc(h.Me))))         // Auth middleware

	// User routes
	mux.Handle("GET /api/users/{id}", mid.CORSMiddleware(mid.AuthMiddleware(svc, http.HandlerFunc(h.GetProfile))))             // Auth middleware
	mux.Handle("POST /api/users/{id}/follow", mid.CORSMiddleware(mid.AuthMiddleware(svc, http.HandlerFunc(h.FollowUser))))     // Auth middleware
	mux.Handle("DELETE /api/users/{id}/follow", mid.CORSMiddleware(mid.AuthMiddleware(svc, http.HandlerFunc(h.UnfollowUser)))) // Auth middleware

	// Follow requests
	mux.Handle("POST /api/users/{id}/follow-request/accept", mid.CORSMiddleware(mid.AuthMiddleware(svc, http.HandlerFunc(h.AcceptRequest))))   // Auth middleware
	mux.Handle("POST /api/users/{id}/follow-request/decline", mid.CORSMiddleware(mid.AuthMiddleware(svc, http.HandlerFunc(h.DeclineRequest)))) // Auth middleware
	mux.Handle("DELETE /api/users/{id}/follow-request", mid.CORSMiddleware(mid.AuthMiddleware(svc, http.HandlerFunc(h.CancelRequest))))        // Auth middleware

	mux.Handle("PATCH /api/users/me", mid.CORSMiddleware(mid.AuthMiddleware(
		svc,
		mid.UploadsMiddleware(
			http.HandlerFunc(h.UpdateProfile),
		),
	))) // Auth middleware + Upload middleware
}
