package users

import (
	"net/http"
	"social/pkg/httputil"
)

type Handler struct {
	svc *Service
}

func NewHandler(svc *Service) *Handler {
	return &Handler{svc: svc}
}

// Create handles POST /api/users.
func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	// TODO(users): decode CreateUserInput, call Service.Create.
	httputil.Error(w, http.StatusNotImplemented, "users: create not implemented")
}

// List handles GET /api/users.
func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	// TODO(users): call Service.List.
	httputil.Error(w, http.StatusNotImplemented, "users: list not implemented")
}

// Get handles GET /api/users/{id}.
func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	// TODO(users): read id := r.PathValue("id"), call Service.Get.
	httputil.Error(w, http.StatusNotImplemented, "users: get not implemented")
}


