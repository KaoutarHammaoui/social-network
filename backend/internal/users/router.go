package users

import (
	"database/sql"
	"net/http"

	mid "social/internal/middleware"
)

func RegisterRoutes(mux *http.ServeMux, db *sql.DB, notificationCreators ...NotificationCreator) {
	registerRoutes(mux, db, nil, notificationCreators...)
}

func RegisterRoutesWithSessionConnectionCloser(mux *http.ServeMux, db *sql.DB, closer SessionConnectionCloser, notificationCreators ...NotificationCreator) {
	registerRoutes(mux, db, closer, notificationCreators...)
}

func registerRoutes(mux *http.ServeMux, db *sql.DB, closer SessionConnectionCloser, notificationCreators ...NotificationCreator) {
	repo := NewUserRepository(db)
	svc := NewService(repo)
	if len(notificationCreators) > 0 {
		svc.SetNotificationCreator(notificationCreators[0])
	}
	svc.SetSessionConnectionCloser(closer)
	h := NewHandler(svc)

	// Authentication routes
	mux.Handle("/api/auth/register", mid.UploadsMiddleware(http.HandlerFunc(h.Register))) // Upload middleware
	mux.Handle("/api/auth/login", http.HandlerFunc(h.Login))
	mux.Handle("/api/auth/logout", mid.AuthMiddleware(svc, http.HandlerFunc(h.Logout))) // Auth middleware
	mux.Handle("/api/auth/me", mid.AuthMiddleware(svc, http.HandlerFunc(h.Me)))         // Auth middleware

	// User routes
	mux.Handle("GET /api/users/search", mid.AuthMiddleware(svc, http.HandlerFunc(h.ListUsers)))              // Auth middleware
	mux.Handle("GET /api/users/{id}", mid.AuthMiddleware(svc, http.HandlerFunc(h.GetProfile)))               // Auth middleware
	mux.Handle("GET /api/users/{id}/followers", mid.AuthMiddleware(svc, http.HandlerFunc(h.ListFollowers)))  // Auth middleware
	mux.Handle("GET /api/users/{id}/following", mid.AuthMiddleware(svc, http.HandlerFunc(h.ListFollowings))) // Auth middleware
	mux.Handle("POST /api/users/{id}/follow", mid.AuthMiddleware(svc, http.HandlerFunc(h.FollowUser)))       // Auth middleware
	mux.Handle("DELETE /api/users/{id}/follow", mid.AuthMiddleware(svc, http.HandlerFunc(h.UnfollowUser)))   // Auth middleware

	// Follow requests
	mux.Handle("POST /api/users/{id}/follow-request/accept", mid.AuthMiddleware(svc, http.HandlerFunc(h.AcceptRequest)))   // Auth middleware
	mux.Handle("POST /api/users/{id}/follow-request/decline", mid.AuthMiddleware(svc, http.HandlerFunc(h.DeclineRequest))) // Auth middleware
	mux.Handle("DELETE /api/users/{id}/follow-request", mid.AuthMiddleware(svc, http.HandlerFunc(h.CancelRequest)))        // Auth middleware

	mux.Handle("PATCH /api/users/me", mid.AuthMiddleware(
		svc,
		mid.UploadsMiddleware(
			http.HandlerFunc(h.UpdateProfile),
		),
	)) // Auth middleware + Upload middleware
}
