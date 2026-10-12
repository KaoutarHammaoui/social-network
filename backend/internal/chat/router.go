package chat

import (
	"database/sql"
	"net/http"

	"social/internal/groups"
	mid "social/internal/middleware"
	"social/internal/users"
)

func RegisterRoutes(mux *http.ServeMux, db *sql.DB, userSvc *users.Service, groupSvc *groups.Service, hub *Connetcion) {
	repo := NewRepo(db)
	svc := NewService(repo, userSvc, groupSvc)
	h := NewHandler(svc)

	auth := func(next http.Handler) http.Handler {
		return mid.CORSMiddleware(mid.AuthMiddleware(userSvc, next))
	}

	mux.Handle("POST /api/messages", auth(http.HandlerFunc(h.SendMessage)))
	mux.Handle("GET /api/messages", auth(http.HandlerFunc(h.GetRecentConversations)))
	mux.Handle("GET /api/messages/{id}", auth(http.HandlerFunc(h.GetConversation)))
	mux.Handle("POST /api/messages/{id}/read", auth(http.HandlerFunc(h.MarkASRead)))
	mux.Handle("POST /api/messages/{id}/read-all", auth(http.HandlerFunc(h.MarkConversationAsRead)))
	mux.Handle("POST /api/groups/{id}/messages", auth(http.HandlerFunc(h.SendGroupMessage)))
	mux.Handle("GET /api/groups/{id}/messages", auth(http.HandlerFunc(h.GetGroupMessages)))

	wsHandler := NewWsHn(hub, svc, userSvc)
	mux.Handle("GET /ws/chat", http.HandlerFunc(wsHandler.HandleWs))
}
