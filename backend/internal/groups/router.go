package groups

import (
	"database/sql"
	"net/http"

	"social/internal/users"
	mid "social/internal/middleware"
)

// RegisterRoutes is the single entry point the central router (backend/server.go)
// calls. It wires the feature's layers: repository → service → handler,
// then mounts the HTTP routes.
func RegisterRoutes(mux *http.ServeMux, db *sql.DB) {
	repo := NewRepository(db)
	svc := NewService(repo)
	h := NewHandler(svc)

	authSvc := users.NewService(users.NewUserRepository(db))

	auth := func(next http.Handler) http.Handler {
		return mid.AuthMiddleware(authSvc, next)
	}

	// Groups
	mux.Handle("POST /api/groups", auth(http.HandlerFunc(h.CreateGroup)))       
	mux.Handle("GET /api/groups", auth(http.HandlerFunc(h.ListGroups)))         
	mux.Handle("GET /api/groups/{id}", auth(http.HandlerFunc(h.GetGroupDetails))) 

	// Invitations
	mux.Handle("POST /api/groups/{id}/invite", auth(http.HandlerFunc(h.InviteUser)))
	mux.Handle("GET /api/groups/invitations", auth(http.HandlerFunc(h.ListMyInvitations)))
	mux.Handle("POST /api/groups/invitations/{id}/accept", auth(http.HandlerFunc(h.AcceptInvitation)))
	mux.Handle("POST /api/groups/invitations/{id}/refuse", auth(http.HandlerFunc(h.RefuseInvitation)))

	// Join requests
	mux.Handle("POST /api/groups/{id}/requests", auth(http.HandlerFunc(h.RequestToJoin)))
	mux.Handle("GET /api/groups/{id}/requests", auth(http.HandlerFunc(h.ListJoinRequests)))
	mux.Handle("POST /api/groups/{id}/requests/{requestId}/accept", auth(http.HandlerFunc(h.AcceptJoinRequest)))
	mux.Handle("POST /api/groups/{id}/requests/{requestId}/refuse", auth(http.HandlerFunc(h.RefuseJoinRequest)))

	// Membership
	mux.Handle("GET /api/groups/{id}/members", auth(http.HandlerFunc(h.ListMembers)))
	mux.Handle("GET /api/groups/{id}/members/{userId}", auth(http.HandlerFunc(h.GetMember)))

	// Group posts
	mux.Handle("POST /api/groups/{id}/posts", auth(mid.UploadsMiddleware(http.HandlerFunc(h.CreateGroupPost)))) 
	mux.Handle("GET /api/groups/{id}/posts", auth(http.HandlerFunc(h.ListGroupPosts)))
	mux.Handle("GET /api/groups/{id}/posts/{postId}", auth(http.HandlerFunc(h.GetGroupPost)))
	mux.Handle("POST /api/groups/{id}/posts/{postId}/comments", auth(mid.UploadsMiddleware(http.HandlerFunc(h.CreateComment)))) 
	mux.Handle("GET /api/groups/{id}/posts/{postId}/comments", auth(http.HandlerFunc(h.ListComments)))
	
	// Events
	mux.Handle("POST /api/groups/{id}/events", auth(http.HandlerFunc(h.CreateEvent)))
	mux.Handle("GET /api/groups/{id}/events", auth(http.HandlerFunc(h.ListEvents)))
	mux.Handle("GET /api/groups/{id}/events/{eventId}", auth(http.HandlerFunc(h.GetEvent)))
	mux.Handle("POST /api/groups/{id}/events/{eventId}/response", auth(http.HandlerFunc(h.RespondToEvent)))
}
