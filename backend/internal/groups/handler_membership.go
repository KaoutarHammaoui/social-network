package groups

import (
	"net/http"

	"social/pkg/httputil"
)

// InviteUser handles POST /api/groups/{id}/invite.
func (h *Handler) InviteUser(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")

	// TODO: decode invite request body and call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: invite user not implemented")
	_ = ctx
}

// ListMyInvitations handles GET /api/groups/invitations.
func (h *Handler) ListMyInvitations(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = ctx

	// TODO: call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: list invitations not implemented")
}

// AcceptInvitation handles POST /api/groups/invitations/{id}/accept.
func (h *Handler) AcceptInvitation(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = ctx

	// TODO: call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: accept invitation not implemented")
}

// RefuseInvitation handles POST /api/groups/invitations/{id}/refuse.
func (h *Handler) RefuseInvitation(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = ctx

	// TODO: call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: refuse invitation not implemented")
}

// RequestToJoin handles POST /api/groups/{id}/requests.
func (h *Handler) RequestToJoin(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = ctx

	// TODO: call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: request to join not implemented")
}

// ListJoinRequests handles GET /api/groups/{id}/requests.
func (h *Handler) ListJoinRequests(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = ctx

	// TODO: call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: list join requests not implemented")
}

// AcceptJoinRequest handles POST /api/groups/{id}/requests/{requestId}/accept.
func (h *Handler) AcceptJoinRequest(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = r.PathValue("requestId")
	_ = ctx

	// TODO: call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: accept join request not implemented")
}

// RefuseJoinRequest handles POST /api/groups/{id}/requests/{requestId}/refuse.
func (h *Handler) RefuseJoinRequest(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = r.PathValue("requestId")
	_ = ctx

	// TODO: call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: refuse join request not implemented")
}

// ListMembers handles GET /api/groups/{id}/members.
func (h *Handler) ListMembers(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = ctx

	// TODO: call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: list members not implemented")
}

// GetMember handles GET /api/groups/{id}/members/{userId}.
func (h *Handler) GetMember(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = r.PathValue("userId")
	_ = ctx

	// TODO: call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: get member not implemented")
}
