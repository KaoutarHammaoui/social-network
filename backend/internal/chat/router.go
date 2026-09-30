package chat

import (
	"database/sql"
	"net/http"
	mid "social/internal/middleware"
	"social/internal/users"
)

func RegisterRoutes(mux *http.ServeMux, db *sql.DB, useerSvc *users.Service) {
	_ = mux
	_ = db
	_=useerSvc
	_=mid.CORSMiddleware
	// repo := NewRepo(db)
	// svc := NewService(repo, useerSvc)
	// h := NewHandler(svc)
	// mux.Handle("POST /api/messages", mid.CORSMiddleware(mid.AuthMiddleware(useerSvc, http.HandlerFunc(h.SendMessage))))
	// mux.Handle("GET /api/messages/{id}", mid.CORSMiddleware(mid.AuthMiddleware(useerSvc, http.HandlerFunc(h.GetConversation))))
	// mux.Handle("POST /api/messages/{id}/read", mid.CORSMiddleware(mid.AuthMiddleware(useerSvc, http.HandlerFunc(h.MarkASRead))))
}
