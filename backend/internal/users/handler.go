package users

import (
	"encoding/json"
	"log"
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

	var req RegisterUpdateRequest

	req.Email = strings.TrimSpace(r.FormValue("email"))
	req.FirstName = strings.TrimSpace(r.FormValue("first_name"))
	req.LastName = strings.TrimSpace(r.FormValue("last_name"))
	req.DateOfBirth = strings.TrimSpace(r.FormValue("date_of_birth"))
	req.Gender = strings.TrimSpace(r.FormValue("gender"))
	req.Nickname = strings.TrimSpace(r.FormValue("nickname"))
	req.AboutMe = strings.TrimSpace(r.FormValue("about_me"))

	req.Password = r.FormValue("password")

	val := strings.TrimSpace(r.FormValue("is_public"))
	req.IsPublic = val == "on" || val == "true" || val == "1"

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
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, "failed to register user: "+msg)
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
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, "unable to login: "+msg)
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "session_id",
		Value:    session.ID,
		Path:     "/",
		Expires:  session.ExpiresAt,
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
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
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, "failed to logout: "+msg)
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
	user, err := h.svc.GetAuthenticatedUser(r.Context())
	if err != nil {
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, "unable to get logged user: "+msg)
		return
	}

	httputil.JSON(w, http.StatusOK, map[string]any{
		"user": user,
	})
}


// FollowUser handles POST /api/users/{id}/follow.
func (h *Handler) FollowUser(w http.ResponseWriter, r *http.Request) {
	pathVal := r.PathValue("id")
	
	profileID, err := strconv.Atoi(pathVal)
	if err != nil || profileID <= 0 {
		httputil.Error(w, http.StatusBadRequest, "invalid user id")
		return
	}
	
	action, err := h.svc.FollowUser(r.Context(), profileID)
	if err != nil {
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, "unable to follow user: "+msg)
		return
	}
	
	httputil.JSON(w, http.StatusOK, map[string]any{
		"message": "follow action successful",
		"action":  action,
	})
}

// UnfollowUser handles DELETE /api/users/{id}/follow
func (h *Handler) UnfollowUser(w http.ResponseWriter, r *http.Request) {
	pathVal := r.PathValue("id")
	
	profileID, err := strconv.Atoi(pathVal)
	if err != nil || profileID <= 0 {
		httputil.Error(w, http.StatusBadRequest, "invalid user id")
		return
	}
	
	err = h.svc.UnfollowUser(r.Context(), profileID)
	if err != nil {
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, "unable to unfollow user: "+msg)
		return
	}

	httputil.JSON(w, http.StatusOK, map[string]any{
		"message": "user unfollowed successfully",
	})
}

// AcceptRequest POST /api/users/{id}/follow-request/accept
func (h *Handler) AcceptRequest(w http.ResponseWriter, r *http.Request) {
	pathVal := r.PathValue("id")
	
	profileID, err := strconv.Atoi(pathVal)
	if err != nil || profileID <= 0 {
		httputil.Error(w, http.StatusBadRequest, "invalid user id")
		return
	}
	
	err = h.svc.AcceptFollowRequest(r.Context(), profileID)
	if err != nil {
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, "unable to accept request: "+msg)
		return
	}
	
	httputil.JSON(w, http.StatusOK, map[string]any{
		"message": "request accepted successfully",
	})
}

func (h *Handler) DeclineRequest(w http.ResponseWriter, r *http.Request) {
	pathVal := r.PathValue("id")
	
	profileID, err := strconv.Atoi(pathVal)
	if err != nil || profileID <= 0 {
		httputil.Error(w, http.StatusBadRequest, "invalid user id")
		return
	}

	err = h.svc.RejectFollowRequest(r.Context(), profileID)
	if err != nil {
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, "unable to decline request: "+msg)
		return
	}
	
	httputil.JSON(w, http.StatusOK, map[string]any{
		"message": "request declined successfully",
	})
}

func (h *Handler) CancelRequest(w http.ResponseWriter, r *http.Request) {
	pathVal := r.PathValue("id")
	
	profileID, err := strconv.Atoi(pathVal)
	if err != nil || profileID <= 0 {
		httputil.Error(w, http.StatusBadRequest, "invalid user id")
		return
	}
	
	err = h.svc.CancelFollowRequest(r.Context(), profileID)
	if err != nil {
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, "unable to cancel request: "+msg)
		return
	}
	
	httputil.JSON(w, http.StatusOK, map[string]any{
		"message": "request cancelled successfully",
	})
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
	
	profile, err := h.svc.GetUserProfile(r.Context(), profileID)
	if err != nil {
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, "unable to get profile: "+msg)
		return
	}
	
	if profile == nil {
		httputil.Error(w, http.StatusNotFound, "user profile not found")
	}
	
	httputil.JSON(w, http.StatusOK, map[string]any{
		"profile": profile,
	})
}

// Create handles POST /api/users.
func (h *Handler) UpdateProfile(w http.ResponseWriter, r *http.Request) {
	// TODO(users): decode CreateUserInput, call Service.Create.
	var updateReq RegisterUpdateRequest

	updateReq.Email = strings.TrimSpace(r.FormValue("email"))
	updateReq.FirstName = strings.TrimSpace(r.FormValue("first_name"))
	updateReq.LastName = strings.TrimSpace(r.FormValue("last_name"))
	updateReq.DateOfBirth = strings.TrimSpace(r.FormValue("date_of_birth"))
	updateReq.Gender = strings.TrimSpace(r.FormValue("gender"))
	updateReq.Nickname = strings.TrimSpace(r.FormValue("nickname"))
	updateReq.AboutMe = strings.TrimSpace(r.FormValue("about_me"))

	updateReq.Password = r.FormValue("password")

	val := strings.TrimSpace(r.FormValue("is_public"))
	updateReq.IsPublic = val == "on" || val == "true" || val == "1"

	avatar, avatarHeader, err := r.FormFile("myImage")
	if err != nil && err != http.ErrMissingFile {
		httputil.Error(w, http.StatusBadRequest, "failed to read avatar file")
		return
	}
	if avatar != nil {
		defer avatar.Close()
		updateReq.Avatar = avatar
		updateReq.AvatarHeader = avatarHeader
	}


	validationErrors, err := h.svc.UpdateUserProfile(r.Context(), &updateReq)
	if err != nil {
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, "failed to update user: "+msg)
		return
	}
	if len(validationErrors) > 0 {
		httputil.JSON(w, http.StatusBadRequest, map[string]any{
			"errors": validationErrors,
		})
		return
	}

	httputil.JSON(w, http.StatusCreated, map[string]string{"message": "user updated successfully"})
}

func (h *Handler) ListUsers(w http.ResponseWriter, r *http.Request){
	queryParams:=r.URL.Query()

	rawQuery:=strings.TrimSpace(queryParams.Get("q"))
	log.Println("LIST USERS =====================>")
	page := 1
	var err error
	if rawPage := queryParams.Get("page"); rawPage != "" {
		page, err = strconv.Atoi(rawPage)
		if err != nil {
			httputil.Error(w, http.StatusBadRequest, "invalid page number")
			return
		}
	}


	result,err:= h.svc.SearchUsers(r.Context(),rawQuery,page)
	if err!=nil {
		status,msg:=ErrorNormalizer(err)
		httputil.Error(w,status,"unable to search users:"+msg)
		return
	}

	httputil.JSON(w,http.StatusOK,map[string]any{
		"users":result.Users,
		"has_more":result.HasMore,
		"page":page,
	})
}
///=================================================================================================================================
// Search is included in ListFollowers and ListFollowings, so no need to have separate search handlers for followers and followings
///=================================================================================================================================
// func (h *Handler) SearchFollowers(w http.ResponseWriter, r *http.Request) {
// 	queryParams := r.URL.Query()
// 	rawQuery := strings.TrimSpace(queryParams.Get("q"))
// 	page := 1
// 	var err error

// 	if rawPage := queryParams.Get("page"); rawPage != "" {
// 		page, err = strconv.Atoi(rawPage)
// 		if err != nil {
// 			httputil.Error(w, http.StatusBadRequest, "invalid page number")
// 			return
// 		}
// 	}

// 	pathVal := r.PathValue("id")
// 	profileID, err := strconv.Atoi(pathVal)
// 	if err != nil || profileID <= 0 {
// 		httputil.Error(w, http.StatusBadRequest, "invalid user id")
// 		return
// 	}

// 	result, err := h.svc.SearchFollowers(r.Context(), rawQuery, profileID, page)
// 	if err != nil {
// 		status, msg := ErrorNormalizer(err)
// 		httputil.Error(w, status, "unable to search followers: "+msg)
// 		return
// 	}

// 	httputil.JSON(w, http.StatusOK, map[string]any{
// 		"followers": result.Users,
// 		"has_more":  result.HasMore,
// 		"page":      page,
// 	})
// }

// func (h *Handler) SearchFollowing(w http.ResponseWriter, r *http.Request) {
// 	queryParams := r.URL.Query()
// 	rawQuery := strings.TrimSpace(queryParams.Get("q"))
// 	page := 1
// 	var err error

// 	if rawPage := queryParams.Get("page"); rawPage != "" {
// 		page, err = strconv.Atoi(rawPage)
// 		if err != nil {
// 			httputil.Error(w, http.StatusBadRequest, "invalid page number")
// 			return
// 		}
// 	}

// 	pathVal := r.PathValue("id")
// 	profileID, err := strconv.Atoi(pathVal)
// 	if err != nil || profileID <= 0 {
// 		httputil.Error(w, http.StatusBadRequest, "invalid user id")
// 		return
// 	}

// 	result, err := h.svc.SearchFollowing(r.Context(), rawQuery, profileID, page)
// 	if err != nil {
// 		status, msg := ErrorNormalizer(err)
// 		httputil.Error(w, status, "unable to search following: "+msg)
// 		return
// 	}

// 	httputil.JSON(w, http.StatusOK, map[string]any{
// 		"following": result.Users,
// 		"has_more":  result.HasMore,
// 		"page":      page,
// 	})
// }

func (h *Handler) ListFollowers(w http.ResponseWriter, r *http.Request) {
	pathVal := r.PathValue("id")
	profileID, err := strconv.Atoi(pathVal)
	if err != nil || profileID <= 0 {
		httputil.Error(w, http.StatusBadRequest, "invalid user id")
		return
	}

	//Check for query params
	queryParams := r.URL.Query()
	rawQuery := strings.TrimSpace(queryParams.Get("q"))
	page := 1
	
	if rawPage := queryParams.Get("page"); rawPage != "" {
		page, err = strconv.Atoi(rawPage)
		if err != nil {
			httputil.Error(w, http.StatusBadRequest, "invalid page number")
			return
		}
	}

	result, err := h.svc.GetFollowers(r.Context(),rawQuery, page, profileID)
	if err != nil {
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, "unable to get followers: "+msg)
		return
	}

	httputil.JSON(w, http.StatusOK, map[string]any{
		"followers": result.Users,
		"has_more":  result.HasMore,
		"page":      page,
	})

}

func (h *Handler) ListFollowings(w http.ResponseWriter, r *http.Request) {
	pathVal := r.PathValue("id")
	profileID, err := strconv.Atoi(pathVal)
	if err != nil || profileID <= 0 {
		httputil.Error(w, http.StatusBadRequest, "invalid user id")
		return
	}

	//Check for query params
	queryParams := r.URL.Query()
	rawQuery := strings.TrimSpace(queryParams.Get("q"))
	page := 1
	
	if rawPage := queryParams.Get("page"); rawPage != "" {
		page, err = strconv.Atoi(rawPage)
		if err != nil {
			httputil.Error(w, http.StatusBadRequest, "invalid page number")
			return
		}
	}
	result, err := h.svc.GetFollowings(r.Context(),rawQuery, page, profileID)
	if err != nil {
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, "unable to get following: "+msg)
		return
	}

	httputil.JSON(w, http.StatusOK, map[string]any{
		"following": result.Users,
		"has_more":  result.HasMore,
		"page":      page,
	})

}