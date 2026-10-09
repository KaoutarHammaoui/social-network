package notifications

import (
	"database/sql"
	"net/http"

	mid "social/internal/middleware"
	"social/internal/users"
)

func RegisterRoutes(mux *http.ServeMux, db *sql.DB, userSvc *users.Service, services ...*Service) {
	var svc *Service
	if len(services) > 0 && services[0] != nil {
		svc = services[0]
	} else {
		svc = NewService(NewRepository(db))
	}
	h := NewHandler(svc)

	mux.Handle("GET /api/notifications", mid.CORSMiddleware(mid.AuthMiddleware(userSvc, http.HandlerFunc(h.GetNotifications))))
	mux.Handle("POST /api/notifications/{id}/read", mid.CORSMiddleware(mid.AuthMiddleware(userSvc, http.HandlerFunc(h.MarkAsRead))))
	mux.Handle("POST /api/notifications/read-all", mid.CORSMiddleware(mid.AuthMiddleware(userSvc, http.HandlerFunc(h.MarkAllAsRead))))
	mux.Handle("GET /api/notifications/unread-count", mid.CORSMiddleware(mid.AuthMiddleware(userSvc, http.HandlerFunc(h.GetUnreadCount))))
}