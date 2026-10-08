package notifications

import (
	"database/sql"
	"net/http"

	mid "social/internal/middleware"
	"social/internal/users"
)

func RegisterRoutes(mux *http.ServeMux, db *sql.DB, userSvc *users.Service) {
	repo := NewRepository(db)
	svc := NewService(repo)
	h := NewHandler(svc)

	mux.Handle("GET /api/notifications", mid.CORSMiddleware(mid.AuthMiddleware(userSvc, http.HandlerFunc(h.GetNotifications))))
	mux.Handle("POST /api/notifications/{id}/read", mid.CORSMiddleware(mid.AuthMiddleware(userSvc, http.HandlerFunc(h.MarkAsRead))))
	mux.Handle("GET /api/notifications/unread-count", mid.CORSMiddleware(mid.AuthMiddleware(userSvc, http.HandlerFunc(h.GetUnreadCount))))
}