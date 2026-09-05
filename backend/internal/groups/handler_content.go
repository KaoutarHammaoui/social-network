package groups

import (
	"net/http"

	"social/pkg/httputil"
)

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

// GetGroupPost handles GET
// api/groups/{id}/posts/{postId}.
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
