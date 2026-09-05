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
