package users

import (
	"database/sql"
	"net/http"

	mid "social/internal/middleware"
)

<<<<<<< HEAD
func RegisterRoutes(mux *http.ServeMux, db *sql.DB) {
	repo := NewUserRepository(db)
	svc := NewService(repo)
=======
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
>>>>>>> ffd2e42 (red btn in group chat+ modified the user service 2 track the session 2 close the ws according 2 that event)
	h := NewHandler(svc)

	// Authentication routes
	mux.Handle("/api/auth/register", mid.CORSMiddleware(mid.UploadsMiddleware(http.HandlerFunc(h.Register)))) // Upload middleware
	mux.Handle("/api/auth/login", mid.CORSMiddleware(http.HandlerFunc(h.Login)))
	mux.Handle("/api/auth/logout", mid.CORSMiddleware(mid.AuthMiddleware(svc, http.HandlerFunc(h.Logout)))) // Auth middleware
	mux.Handle("/api/auth/me", mid.CORSMiddleware(mid.AuthMiddleware(svc, http.HandlerFunc(h.Me))))         // Auth middleware

	// User routes
<<<<<<< HEAD
	mux.Handle("GET /api/users/{id}", mid.CORSMiddleware(mid.AuthMiddleware(svc, http.HandlerFunc(h.GetProfile))))             // Auth middleware
	mux.Handle("POST /api/users/{id}/follow", mid.CORSMiddleware(mid.AuthMiddleware(svc, http.HandlerFunc(h.FollowUser))))     // Auth middleware
	mux.Handle("DELETE /api/users/{id}/follow", mid.CORSMiddleware(mid.AuthMiddleware(svc, http.HandlerFunc(h.UnfollowUser)))) // Auth middleware
=======
	mux.Handle("GET /api/users/search", mid.AuthMiddleware(svc, http.HandlerFunc(h.ListUsers)))              // Auth middleware
	mux.Handle("GET /api/users/{id}", mid.AuthMiddleware(svc, http.HandlerFunc(h.GetProfile)))               // Auth middleware
	mux.Handle("GET /api/users/{id}/followers", mid.AuthMiddleware(svc, http.HandlerFunc(h.ListFollowers)))  // Auth middleware
	mux.Handle("GET /api/users/{id}/following", mid.AuthMiddleware(svc, http.HandlerFunc(h.ListFollowings))) // Auth middleware
	mux.Handle("POST /api/users/{id}/follow", mid.AuthMiddleware(svc, http.HandlerFunc(h.FollowUser)))       // Auth middleware
	mux.Handle("DELETE /api/users/{id}/follow", mid.AuthMiddleware(svc, http.HandlerFunc(h.UnfollowUser)))   // Auth middleware
>>>>>>> ffd2e42 (red btn in group chat+ modified the user service 2 track the session 2 close the ws according 2 that event)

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
