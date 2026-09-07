package users

import (
	"encoding/json"
	"net/http"
	"strings"

	"social/pkg/httputil"
)

type Handler struct {
	svc *Service
}

type ValidationErrors map[string]string

func NewHandler(svc *Service) *Handler {
	return &Handler{svc: svc}
}

// Register handles POST /api/auth/register.
func (h *Handler) Register(w http.ResponseWriter, r *http.Request) {
	// TODO(users): decode CreateUserInput, call Service.Create.
	if r.Method != http.MethodPost {
		httputil.Error(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	var req RegisterRequest

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.Error(w, http.StatusBadRequest, "invalid request body")
		return
	}

	errors := make(ValidationErrors)
	
	if strings.TrimSpace(req.Email) == "" {
		errors["email"] = "email is required"
	}

	if strings.TrimSpace(req.FirstName) == "" {
		errors["first_name"] = "first name is required"
	}

	if strings.TrimSpace(req.LastName) == "" {
		errors["last_name"] = "last name is required"
	}

	if req.Password == "" {
		errors["password"] = "password is required"
		return
	}

	if req.DateOfBirth == "" {
		errors["date_of_birth"] = "date of birth is required"
	}

	if len(errors) > 0 {
		httputil.JSON(w, http.StatusBadRequest, map[string]any{
			"errors": errors,
		})
		return
	}

	err := h.svc.RegisterUser(&User{
		Email:       req.Email,
		PasswordHash: req.Password, // In a real application, hash the password before storing it.
		FirstName:   req.FirstName,
		LastName:    req.LastName,
		DateOfBirth: req.DateOfBirth,
		Gender:      req.Gender,
		AvatarURL:   req.AvatarURL,
		Nickname:    req.Nickname,
		AboutMe:     req.AboutMe,
		IsPublic:    req.IsPublic,
	})
	
	if err != nil {
		httputil.Error(w, http.StatusInternalServerError, "failed to register user")
		return
	}
	
	httputil.JSON(w, http.StatusCreated, map[string]string{"message": "user registered successfully"})
}


// Login handles GET /api/auth/login.
func (h *Handler) Login(w http.ResponseWriter, r *http.Request) {
	// TODO(users): call Service.List.
	if r.Method != http.MethodPost {
		httputil.Error(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	var req LoginRequest

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.Error(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if strings.TrimSpace(req.Identifier) == "" {
		httputil.Error(w, http.StatusBadRequest, "identifier is required")
		return
	}

	if req.Password == "" {
		httputil.Error(w, http.StatusBadRequest, "password is required")
		return
	}

	session, err := h.svc.Login(r.Context(), req.Identifier, req.Password)
	if err != nil {
		httputil.Error(w, http.StatusUnauthorized, "invalid credentials")
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "session_id",
		Value:    session.ID,
		Expires:  session.ExpiresAt,
		HttpOnly: true,
	})

	httputil.JSON(w, http.StatusOK, map[string]any{
		"user_id": session.UserID,
	})
}

// Logout handles GET /api/auth/logout.
func (h *Handler) Logout(w http.ResponseWriter, r *http.Request) {
	// TODO(users): call Service.List.
	if r.Method != http.MethodPost {
		httputil.Error(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	sessionCookie := r.Context().Value(SessionContextKey).(*Session)

	err := h.svc.Logout(r.Context(), sessionCookie.ID)
	if err != nil {
		httputil.Error(w, http.StatusInternalServerError, "failed to logout")
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "session_id",
		Value:    "",
		MaxAge:   -1,
		HttpOnly: true,
	})

	httputil.JSON(w, http.StatusOK, map[string]any{
		"message": "logged out successfully",
	})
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
