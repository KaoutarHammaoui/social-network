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

// Register handles POST /api/auth/register.
func (h *Handler) Register(w http.ResponseWriter, r *http.Request) {
	// TODO(users): decode CreateUserInput, call Service.Create.
	httputil.Error(w, http.StatusNotImplemented, "users: create not implemented")
}

// Login handles GET /api/auth/login.
func (h *Handler) Login(w http.ResponseWriter, r *http.Request) {
	// TODO(users): call Service.List.
	httputil.Error(w, http.StatusNotImplemented, "users: list not implemented")
}

// Logout handles GET /api/auth/logout.
func (h *Handler) Logout(w http.ResponseWriter, r *http.Request) {
	// TODO(users): call Service.List.
	httputil.Error(w, http.StatusNotImplemented, "users: list not implemented")
}

// Me handles GET /api/auth/me.
func (h *Handler) Me(w http.ResponseWriter, r *http.Request) {
	// TODO(users): call Service.List.
	httputil.Error(w, http.StatusNotImplemented, "users: list not implemented")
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


