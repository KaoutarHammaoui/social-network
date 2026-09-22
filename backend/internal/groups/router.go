package groups

import (
	"database/sql"
	"net/http"

	mid "social/internal/middleware"
)

// RegisterRoutes is the single entry point the central router (backend/server.go)
// calls. It wires the feature's layers: repository → service → handler,
func RegisterRoutes(mux *http.ServeMux, db *sql.DB, auth func(http.Handler) http.Handler) {
	repo := NewRepository(db)
	svc := NewService(repo)
	h := NewHandler(svc)

	// Groups
	mux.Handle("POST /api/groups", mid.CORSMiddleware(auth(http.HandlerFunc(h.CreateGroup))))
	mux.Handle("GET /api/groups", mid.CORSMiddleware(auth(http.HandlerFunc(h.ListGroups))))
	// mux.Handle("GET /api/groups/mine", mid.CORSMiddleware(auth(http.HandlerFunc(h.ListMyGroups))))
	mux.Handle("GET /api/groups/{id}", mid.CORSMiddleware(auth(http.HandlerFunc(h.GetGroupDetails))))

	// Invitations
	mux.Handle("POST /api/groups/{id}/invite", mid.CORSMiddleware(auth(http.HandlerFunc(h.InviteUser))))
	mux.Handle("GET /api/groups/invitations", mid.CORSMiddleware(auth(http.HandlerFunc(h.ListMyInvitations))))
	mux.Handle("POST /api/groups/invitations/{id}/accept", mid.CORSMiddleware(auth(http.HandlerFunc(h.AcceptInvitation))))
	mux.Handle("POST /api/groups/invitations/{id}/refuse", mid.CORSMiddleware(auth(http.HandlerFunc(h.RefuseInvitation))))

	// Join requests
	mux.Handle("POST /api/groups/{id}/requests", mid.CORSMiddleware(auth(http.HandlerFunc(h.RequestToJoin))))
	mux.Handle("GET /api/groups/{id}/requests", mid.CORSMiddleware(auth(http.HandlerFunc(h.ListJoinRequests))))
	mux.Handle("POST /api/groups/{id}/requests/{requestId}/accept", mid.CORSMiddleware(auth(http.HandlerFunc(h.AcceptJoinRequest))))
	mux.Handle("POST /api/groups/{id}/requests/{requestId}/refuse", mid.CORSMiddleware(auth(http.HandlerFunc(h.RefuseJoinRequest))))

	// Membership
	mux.Handle("GET /api/groups/{id}/members", mid.CORSMiddleware(auth(http.HandlerFunc(h.ListMembers))))
	mux.Handle("GET /api/groups/{id}/members/{userId}", mid.CORSMiddleware(auth(http.HandlerFunc(h.GetMember))))

	// Group posts
	mux.Handle("POST /api/groups/{id}/posts", mid.CORSMiddleware(auth(mid.UploadsMiddleware(http.HandlerFunc(h.CreateGroupPost)))))
	mux.Handle("GET /api/groups/{id}/posts", mid.CORSMiddleware(auth(http.HandlerFunc(h.ListGroupPosts))))
	mux.Handle("GET /api/groups/{id}/posts/{postId}", mid.CORSMiddleware(auth(http.HandlerFunc(h.GetGroupPost))))
	mux.Handle("POST /api/groups/{id}/posts/{postId}/comments", mid.CORSMiddleware(auth(mid.UploadsMiddleware(http.HandlerFunc(h.CreateComment)))))
	mux.Handle("GET /api/groups/{id}/posts/{postId}/comments", mid.CORSMiddleware(auth(http.HandlerFunc(h.ListComments))))

	// Events
	mux.Handle("POST /api/groups/{id}/events", mid.CORSMiddleware(auth(http.HandlerFunc(h.CreateEvent))))
	mux.Handle("GET /api/groups/{id}/events", mid.CORSMiddleware(auth(http.HandlerFunc(h.ListEvents))))
	mux.Handle("GET /api/groups/{id}/events/{eventId}", mid.CORSMiddleware(auth(http.HandlerFunc(h.GetEvent))))
	mux.Handle("POST /api/groups/{id}/events/{eventId}/response", mid.CORSMiddleware(auth(http.HandlerFunc(h.RespondToEvent))))
}
