package groups

import (
	"net/http"

	"social/pkg/httputil"
)

// InviteUser handles POST /api/groups/{id}/invite.
func (h *Handler) InviteUser(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}

	var req InviteUserRequest
	if !decodeJSON(w, r, &req) {
		return
	}

	if err := h.svc.InviteUser(r.Context(), groupID, req); err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusCreated, map[string]string{"message": "invitation sent"})
}

// ListMyInvitations handles GET /api/groups/invitations.
func (h *Handler) ListMyInvitations(w http.ResponseWriter, r *http.Request) {
	invitations, err := h.svc.ListMyInvitations(r.Context())
	if err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, invitations)
}

// ListMyGroups handles GET /api/groups/mine.
// func (h *Handler) ListMyGroups(w http.ResponseWriter, r *http.Request) {
// 	groups, err := h.svc.ListMyGroups(r.Context())
// 	if err != nil {
// 		writeServiceError(w, err)
// 		return
// 	}
// 	httputil.JSON(w, http.StatusOK, groups)
// }

// AcceptInvitation handles POST /api/groups/invitations/{id}/accept.
func (h *Handler) AcceptInvitation(w http.ResponseWriter, r *http.Request) {
	invitationID, ok := pathID(w, r, "id")
	if !ok {
		return
	}

	if err := h.svc.AcceptInvitation(r.Context(), invitationID); err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, map[string]string{"message": "invitation accepted"})
}

// RefuseInvitation handles POST /api/groups/invitations/{id}/refuse.
func (h *Handler) RefuseInvitation(w http.ResponseWriter, r *http.Request) {
	invitationID, ok := pathID(w, r, "id")
	if !ok {
		return
	}

	if err := h.svc.RefuseInvitation(r.Context(), invitationID); err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, map[string]string{"message": "invitation refused"})
}

// RequestToJoin handles POST /api/groups/{id}/requests.
func (h *Handler) RequestToJoin(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}

	if err := h.svc.RequestToJoin(r.Context(), groupID); err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusCreated, map[string]string{"message": "join request sent"})
}

// ListJoinRequests handles GET /api/groups/{id}/requests.
func (h *Handler) ListJoinRequests(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}

	requests, err := h.svc.ListJoinRequests(r.Context(), groupID)
	if err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, requests)
}

// AcceptJoinRequest handles POST /api/groups/{id}/requests/{requestId}/accept.
func (h *Handler) AcceptJoinRequest(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}
	requestID, ok := pathID(w, r, "requestId")
	if !ok {
		return
	}

	if err := h.svc.AcceptJoinRequest(r.Context(), groupID, requestID); err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, map[string]string{"message": "join request accepted"})
}

// RefuseJoinRequest handles POST /api/groups/{id}/requests/{requestId}/refuse.
func (h *Handler) RefuseJoinRequest(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}
	requestID, ok := pathID(w, r, "requestId")
	if !ok {
		return
	}

	if err := h.svc.RefuseJoinRequest(r.Context(), groupID, requestID); err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, map[string]string{"message": "join request refused"})
}

// ListMembers handles GET /api/groups/{id}/members.
func (h *Handler) ListMembers(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}

	search := r.URL.Query().Get("search")
	page := r.URL.Query().Get("page")

	members, err := h.svc.ListMembers(r.Context(), groupID, search, page)
	if err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, members)
}

// ListNonMembers handles GET /api/groups/{id}/non-members.
func (h *Handler) ListNonMembers(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}

	search := r.URL.Query().Get("search")
	page := r.URL.Query().Get("page")

	members, err := h.svc.ListNonMembers(r.Context(), groupID, search, page)
	if err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, members)
}

// GetMember handles GET /api/groups/{id}/members/{userId}.
func (h *Handler) GetMember(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}
	userID, ok := pathID(w, r, "userId")
	if !ok {
		return
	}

	member, err := h.svc.GetMember(r.Context(), groupID, userID)
	if err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, member)
}
