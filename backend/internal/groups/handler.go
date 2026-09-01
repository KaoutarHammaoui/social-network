package groups

import (
	"net/http"

	"social/backend/pkg/httputil"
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
func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	// TODO(groups): decode CreateGroupInput, call Service.Create.
	httputil.Error(w, http.StatusNotImplemented, "groups: create not implemented")
}

// List handles GET /api/groups.
func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	// TODO(groups): call Service.List.
	httputil.Error(w, http.StatusNotImplemented, "groups: list not implemented")
}

// Get handles GET /api/groups/{id}.
func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	// TODO(groups): read id := r.PathValue("id"), call Service.Get.
	httputil.Error(w, http.StatusNotImplemented, "groups: get not implemented")
}
