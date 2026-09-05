package groups

import (
	"net/http"

	"social/pkg/httputil"
)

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
