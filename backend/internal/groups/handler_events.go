package groups

import (
	"net/http"

	"social/pkg/httputil"
)

// CreateEvent handles POST /api/groups/{id}/events.
func (h *Handler) CreateEvent(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}

	var req CreateEventRequest
	if !decodeJSON(w, r, &req) {
		return
	}

	event, err := h.svc.CreateEvent(r.Context(), groupID, req)
	if err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusCreated, event)
}

// ListEvents handles GET /api/groups/{id}/events.
func (h *Handler) ListEvents(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}

	events, err := h.svc.ListEvents(r.Context(), groupID, r.URL.Query().Get("page"))
	if err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, events)
}

// GetEvent handles GET /api/groups/{id}/events/{eventId}.
func (h *Handler) GetEvent(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}
	eventID, ok := pathID(w, r, "eventId")
	if !ok {
		return
	}

	event, err := h.svc.GetEvent(r.Context(), groupID, eventID)
	if err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, event)
}

// RespondToEvent handles POST /api/groups/{id}/events/{eventId}/response.
func (h *Handler) RespondToEvent(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}
	eventID, ok := pathID(w, r, "eventId")
	if !ok {
		return
	}

	var req RespondEventRequest
	if !decodeJSON(w, r, &req) {
		return
	}

	if err := h.svc.RespondToEvent(r.Context(), groupID, eventID, req); err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, map[string]string{"message": "response saved"})
}