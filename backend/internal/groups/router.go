package groups

import (
	"database/sql"
	"net/http"
)

// RegisterRoutes is the single entry point the central router (backend/server.go)
// calls. It wires the feature's layers: repository → service → handler,
// then mounts the HTTP routes.
func RegisterRoutes(mux *http.ServeMux, db *sql.DB) {
	repo := NewRepository(db)
	svc := NewService(repo)
	h := NewHandler(svc)

	// Groups
	mux.HandleFunc("POST /api/groups", h.CreateGroup)
	mux.HandleFunc("GET /api/groups", h.ListGroups)
	mux.HandleFunc("GET /api/groups/{id}", h.GetGroupDetails)

	// Invitations
	mux.HandleFunc("POST /api/groups/{id}/invite", h.InviteUser)
	mux.HandleFunc("GET /api/groups/invitations", h.ListMyInvitations)
	mux.HandleFunc("POST /api/groups/invitations/{id}/accept", h.AcceptInvitation)
	mux.HandleFunc("POST /api/groups/invitations/{id}/refuse", h.RefuseInvitation)

	// Join requests
	mux.HandleFunc("POST /api/groups/{id}/requests", h.RequestToJoin)
	mux.HandleFunc("GET /api/groups/{id}/requests", h.ListJoinRequests)
	mux.HandleFunc("POST /api/groups/{id}/requests/{requestId}/accept", h.AcceptJoinRequest)
	mux.HandleFunc("POST /api/groups/{id}/requests/{requestId}/refuse", h.RefuseJoinRequest)

	// Membership
	mux.HandleFunc("GET /api/groups/{id}/members", h.ListMembers)
	mux.HandleFunc("GET /api/groups/{id}/members/{userId}", h.GetMember)

	// Group posts
	mux.HandleFunc("POST /api/groups/{id}/posts", h.CreateGroupPost)
	mux.HandleFunc("GET /api/groups/{id}/posts", h.ListGroupPosts)
	mux.HandleFunc("GET /api/groups/{id}/posts/{postId}", h.GetGroupPost)
	mux.HandleFunc("POST /api/groups/{id}/posts/{postId}/comments", h.CreateComment)
	mux.HandleFunc("GET /api/groups/{id}/posts/{postId}/comments", h.ListComments)

	// Events
	mux.HandleFunc("POST /api/groups/{id}/events", h.CreateEvent)
	mux.HandleFunc("GET /api/groups/{id}/events", h.ListEvents)
	mux.HandleFunc("GET /api/groups/{id}/events/{eventId}", h.GetEvent)
	mux.HandleFunc("POST /api/groups/{id}/events/{eventId}/response", h.RespondToEvent)
}
