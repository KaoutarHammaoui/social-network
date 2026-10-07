package groups

import (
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

// CreateGroup handles POST /api/groups.
func (h *Handler) CreateGroup(w http.ResponseWriter, r *http.Request) {
	var req CreateGroupRequest
	if !decodeJSON(w, r, &req) {
		return
	}

	group, err := h.svc.CreateGroup(r.Context(), req)
	if err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusCreated, group)
}

// ListGroups handles GET /api/groups.
func (h *Handler) ListGroups(w http.ResponseWriter, r *http.Request) {
	search := r.URL.Query().Get("search")
	mine := r.URL.Query().Get("mine") == "true"
	page := r.URL.Query().Get("page")

	groups, err := h.svc.ListGroups(r.Context(), search, page, mine)
	if err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, groups)
}

// GetGroupDetails handles GET /api/groups/{id}.
func (h *Handler) GetGroupDetails(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}

	group, err := h.svc.GetGroupDetails(r.Context(), groupID)
	if err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, group)
}
