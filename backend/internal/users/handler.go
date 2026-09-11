package users

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"social/pkg/httputil"
	"social/pkg/utils"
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
	if r.Method != http.MethodPost {
		httputil.Error(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	var req RegisterRequest

	req.Email = strings.TrimSpace(r.FormValue("email"))
	req.FirstName = strings.TrimSpace(r.FormValue("first_name"))
	req.LastName = strings.TrimSpace(r.FormValue("last_name"))
	req.DateOfBirth = strings.TrimSpace(r.FormValue("date_of_birth"))
	req.Gender = strings.TrimSpace(r.FormValue("gender"))
	req.Nickname = strings.TrimSpace(r.FormValue("nickname"))
	req.AboutMe = strings.TrimSpace(r.FormValue("about_me"))

	req.Password = r.FormValue("password")
	req.IsPublic = r.FormValue("is_public") == "true"

	avatar, avatarHeader, err := r.FormFile("myImage")

	if err != nil && err != http.ErrMissingFile {
		httputil.Error(w, http.StatusBadRequest, "failed to read avatar file")
		return
	}
	if avatar != nil {
		defer avatar.Close()
	}

	errors := make(ValidationErrors)

	if req.Email == "" {
		errors["email"] = "email is required"
	}

	if req.FirstName == "" {
		errors["first_name"] = "first name is required"
	}

	if req.LastName == "" {
		errors["last_name"] = "last name is required"
	}

	if req.Password == "" {
		errors["password"] = "password is required"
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

	req.Avatar = avatar
	req.AvatarHeader = avatarHeader

	validationErrors, err := h.svc.RegisterUser(r.Context(), &req)
	if err != nil {
		httputil.Error(w, http.StatusInternalServerError, "failed to register user")
		return
	}

	if len(validationErrors) > 0 {
		httputil.JSON(w, http.StatusBadRequest, map[string]any{
			"errors": validationErrors,
		})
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
	userId := r.Context().Value(utils.UserIdContextKey).(int)

	err := h.svc.Logout(r.Context(), userId)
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
func (h *Handler) UpdateProfile(w http.ResponseWriter, r *http.Request) {
	// TODO(users): decode CreateUserInput, call Service.Create.
	httputil.Error(w, http.StatusNotImplemented, "users: create not implemented")
}

// FollowUser handles POST /api/users/{id}/follow.
func (h *Handler) FollowUser(w http.ResponseWriter, r *http.Request) {
	pathVal := r.PathValue("id")

	profileID, err := strconv.Atoi(pathVal)
	if err != nil || profileID <= 0 {
		httputil.Error(w, http.StatusBadRequest, "invalid user id")
		return
	}

	err = h.svc.FollowUser(r.Context(),profileID)
	if err != nil {
		httputil.Error(w, http.StatusInternalServerError, "unable to follow user")
		return
	}

	httputil.JSON(w, http.StatusOK, map[string]any{
		"message": "user followed successfully",
	})

}

// UnfollowUser handles DELETE /api/users/{id}/follow
func (h *Handler) UnfollowUser(w http.ResponseWriter, r *http.Request){
	pathVal := r.PathValue("id")

	profileID, err := strconv.Atoi(pathVal)
	if err != nil || profileID <= 0 {
		httputil.Error(w, http.StatusBadRequest, "invalid user id")
		return
	}

	err = h.svc.UnfollowUser(r.Context(),profileID)
	if err != nil {
		httputil.Error(w, http.StatusInternalServerError, "unable to unfollow user")
		return
	}

	httputil.JSON(w, http.StatusOK, map[string]any{
		"message": "user unfollowed successfully",
	})
}
//AcceptRequest POST /api/users/{id}/follow-request/accept
func (h *Handler) AcceptRequest(w http.ResponseWriter, r *http.Request){
	
}

func (h *Handler) DeclineRequest(w http.ResponseWriter, r *http.Request){
	
}

func (h *Handler) CancelRequest(w http.ResponseWriter, r *http.Request){
	
}

// Get handles GET /api/users/{id}.
func (h *Handler) GetProfile(w http.ResponseWriter, r *http.Request) {
	// TODO(users): read id := r.PathValue("id"), call Service.Get.
	pathVal := r.PathValue("id")

	profileID, err := strconv.Atoi(pathVal)
	if err != nil || profileID <= 0 {
		httputil.Error(w, http.StatusBadRequest, "invalid user id")
		return
	}

	profile, err := h.svc.GetUserProfile(r.Context(),profileID)
	if err != nil {
		httputil.Error(w, http.StatusInternalServerError, "unable to get profile")
		return
	}

	if profile == nil {
		httputil.Error(w, http.StatusNotFound, "user profile not found")
	}

	httputil.JSON(w, http.StatusOK, map[string]any{
		"profile": profile,
	})
}
