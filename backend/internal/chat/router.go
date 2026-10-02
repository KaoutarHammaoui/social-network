package chat

import (
	"database/sql"
	"net/http"
	mid "social/internal/middleware"
	"social/internal/users"
)

func RegisterRoutes(mux *http.ServeMux, db *sql.DB, useerSvc *users.Service,groupSvc GroupMembershipChecker,hub *Connetcion) {
	_ = mux
	_ = db
	_=useerSvc
	_=mid.CORSMiddleware
	_=groupSvc
	_=hub
	// repo := NewRepo(db)
	// svc := NewService(repo, useerSvc)
	// h := NewHandler(svc)
	// mux.Handle("POST /api/messages", mid.CORSMiddleware(mid.AuthMiddleware(useerSvc, http.HandlerFunc(h.SendMessage))))
	// mux.Handle("GET /api/messages/{id}", mid.CORSMiddleware(mid.AuthMiddleware(useerSvc, http.HandlerFunc(h.GetConversation))))
	// mux.Handle("POST /api/messages/{id}/read", mid.CORSMiddleware(mid.AuthMiddleware(useerSvc, http.HandlerFunc(h.MarkASRead))))

	// mux.Handle("POST /api/groups/{id}/messages", mid.CORSMiddleware(mid.AuthMiddleware(useerSvc, http.HandlerFunc(h.SendGroupMessage))))
	// mux.Handle("GET /api/groups/{id}/messages", mid.CORSMiddleware(mid.AuthMiddleware(useerSvc, http.HandlerFunc(h.GetGroupMessages))))
	
	// wsHandler := NewWsHn(hub, svc, useerSvc)
	// mux.Handle("GET /ws/chat", http.HandlerFunc(wsHandler.HandleWs))

}
