package groups

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"

	"social/pkg/httputil"
)

// Handler translates HTTP requests into service calls and writes responses.
// No SQL, no business rules — those belong in repository.go / service.go.
type Handler struct {
	svc *Service
}

func NewHandler(svc *Service) *Handler {
	return &Handler{svc: svc}
}

// Create handles POST /api/groups.
func (h *Handler) CreateGroup(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	var req CreateGroupRequest
	decoder := json.NewDecoder(r.Body)
	if err := decoder.Decode(&req); err != nil {
		httputil.Error(w, http.StatusBadRequest, "groups: invalid json")
		return
	}

	group, err := h.svc.CreateGroup(ctx, req)
	if err != nil {
		if errors.Is(err, ErrInvalidInput) {
			httputil.Error(w, http.StatusBadRequest, err.Error())
			return
		}
		log.Println("Error:", err)
		httputil.Error(w, http.StatusInternalServerError, "internal server error")
		return
	}

	httputil.JSON(w, http.StatusCreated, group)
}

// List handles GET /api/groups.
func (h *Handler) ListGroups(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	groups, err := h.svc.ListGroups(ctx)
	if err != nil {
		log.Println("Error:", err)
		httputil.Error(w, http.StatusInternalServerError, "internal server error")
		return
	}
	httputil.JSON(w, http.StatusOK, groups)
}

// Get handles GET /api/groups/{id}.
func (h *Handler) GetGroupDetails(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	ctx := r.Context()
	group, err := h.svc.GetGroupDetails(ctx, id)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			httputil.Error(w, http.StatusNotFound, err.Error())
			return
		}
		log.Println("Error:", err)
		httputil.Error(w, http.StatusInternalServerError, "internal server error")
		return
	}

	httputil.JSON(w, http.StatusOK, group)
}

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

// CreateGroupPost handles POST /api/groups/{id}/posts.
func (h *Handler) CreateGroupPost(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = ctx

	// TODO: decode post body and call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: create group post not implemented")
}

// ListGroupPosts handles GET /api/groups/{id}/posts.
func (h *Handler) ListGroupPosts(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = ctx

	// TODO: call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: list group posts not implemented")
}

// GetGroupPost handles GET /api/groups/{id}/posts/{postId}.
func (h *Handler) GetGroupPost(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = r.PathValue("postId")
	_ = ctx

	// TODO: call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: get group post not implemented")
}

// CreateComment handles POST /api/groups/{id}/posts/{postId}/comments.
func (h *Handler) CreateComment(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = r.PathValue("postId")
	_ = ctx

	// TODO: decode comment body and call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: create comment not implemented")
}

// ListComments handles GET /api/groups/{id}/posts/{postId}/comments.
func (h *Handler) ListComments(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = r.PathValue("postId")
	_ = ctx

	// TODO: call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: list comments not implemented")
}

// CreateEvent handles POST /api/groups/{id}/events.
func (h *Handler) CreateEvent(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = ctx

	// TODO: decode event body and call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: create event not implemented")
}

// ListEvents handles GET /api/groups/{id}/events.
func (h *Handler) ListEvents(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = ctx

	// TODO: call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: list events not implemented")
}

// GetEvent handles GET /api/groups/{id}/events/{eventId}.
func (h *Handler) GetEvent(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = r.PathValue("eventId")
	_ = ctx

	// TODO: call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: get event not implemented")
}

// RespondToEvent handles POST /api/groups/{id}/events/{eventId}/response.
func (h *Handler) RespondToEvent(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	_ = r.PathValue("id")
	_ = r.PathValue("eventId")
	_ = ctx

	// TODO: decode response body (GOING / NOT_GOING) and call service.
	httputil.Error(w, http.StatusNotImplemented, "groups: respond to event not implemented")
}
