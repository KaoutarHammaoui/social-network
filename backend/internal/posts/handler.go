package posts

import (
	"errors"
	"net/http"
	"social/pkg/httputil"
	"social/pkg/storage"
	"social/pkg/utils"
	"strconv"
	"strings"
)

type Handler struct {
	svc *PostService
}

func NewHandler(svc *PostService) *Handler {
	return &Handler{svc: svc}
}

func (h *Handler) CreatePostHandler(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	if r.Method != "POST" {
		httputil.Error(w, http.StatusMethodNotAllowed, "Method Not Allowed")
		return
	}
	contentType := r.Header.Get("Content-Type")
	if !strings.HasPrefix(contentType, "multipart/form-data") {
		httputil.Error(w, http.StatusBadRequest, "Content Type :multipart/form-data")
		return
	}
	data := PostRequest{}
	data.Title = r.FormValue("title")
	data.Content = r.FormValue("content")
	s := 0
	if strings.TrimSpace(r.FormValue("state")) != "" {
		state, err := strconv.Atoi(r.FormValue("state"))
		if err != nil {
			httputil.Error(w, http.StatusBadRequest, err.Error())
			return
		}
		s = state
	}
	userID := ctx.Value(utils.UserIdContextKey).(int)

	data.State = s
	for _, user := range r.Form["users"] {
		id, err := strconv.Atoi(user)
		if err != nil {
			httputil.Error(w, http.StatusBadRequest, "invalid user id")
			return
		}
		if id == userID {
			httputil.Error(w, http.StatusBadRequest, "you can't add yourself to the allowed users list")
			return
		}
		data.Users = append(data.Users, id)
	}
	file, header, err := r.FormFile("myImage")

	if err != nil && !errors.Is(err, http.ErrMissingFile) {
		httputil.Error(w, http.StatusBadRequest, err.Error())
		return
	}

	if errors.Is(err, http.ErrMissingFile) {
		file = nil
		header = nil
	}

	imagePath, err := h.svc.ValidateInputCreatePost(ctx, data, file, header)
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, err.Error())
		return
	}
	if file != nil {
		defer file.Close()
	}

	post := Post{
		UserId:  userID,
		Title:   data.Title,
		Content: data.Content,
		Image:   imagePath,
		State:   data.State,
	}

	if data.State == 2 {
		if len(data.Users) == 0 {
			httputil.Error(w, http.StatusBadRequest, "u must choose at Least One user")
			return
		}
		if err := h.svc.repo.TransactionPostAllowedUsers(ctx, &post, data.Users); err != nil {
			storage.DeleteImage(imagePath)
			httputil.Error(w, http.StatusInternalServerError, err.Error())
			return
		}

	} else {
		if _, err := h.svc.repo.InsertPost(ctx, &post); err != nil {
			storage.DeleteImage(imagePath)
			httputil.Error(w, http.StatusInternalServerError, err.Error())
			return
		}
	}
	httputil.JSON(w, http.StatusOK, "Post Created Succeffly")
}

func (h *Handler) GetPostsByUserId(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	if r.Method != "GET" {
		httputil.Error(w, http.StatusBadRequest, "Method Not Allowed")
		return
	}

	nId := r.PathValue("id")
	userId, err := strconv.Atoi(nId)
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, "Invalid number User Id")
		return
	}

	nLimit := r.URL.Query().Get("limit")
	limit, err := strconv.Atoi(nLimit)
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, "Invalid number Limit")
		return
	}

	cursorCreatedAt := r.URL.Query().Get("cursorCreatedAt")

	cursorID := 0

	if cursorCreatedAt != "" {
		nCursorID := r.URL.Query().Get("cursorId")

		cursorID, err = strconv.Atoi(nCursorID)
		if err != nil {
			httputil.Error(w, http.StatusBadRequest, "Invalid cursor ID")
			return
		}
	}
	posts, err := h.svc.repo.GetPostsByUserId(ctx, userId, limit, cursorCreatedAt, cursorID)

	if err != nil {
		httputil.Error(w, http.StatusInternalServerError, err.Error())
		return
	}

	httputil.JSON(w, http.StatusOK, posts)
}

func (h *Handler) GetPostsFeed(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	if r.Method != "GET" {
		httputil.Error(w, http.StatusBadRequest, "Method Not Allowed")
		return
	}

	nLimit := r.URL.Query().Get("limit")
	limit, err := strconv.Atoi(nLimit)
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, "Invalid number Limit")
		return
	}

	cursorCreatedAt := r.URL.Query().Get("cursorCreatedAt")

	cursorID := 0

	if cursorCreatedAt != "" {
		nCursorID := r.URL.Query().Get("cursorId")

		cursorID, err = strconv.Atoi(nCursorID)
		if err != nil {
			httputil.Error(w, http.StatusBadRequest, "Invalid cursor ID")
			return
		}
	}

	posts, err := h.svc.repo.GetAllowedPostsUser(
		ctx,
		ctx.Value(utils.UserIdContextKey).(int),
		limit,
		cursorCreatedAt,
		cursorID,
	)

	if err != nil {
		httputil.Error(w, http.StatusInternalServerError, err.Error())
		return
	}

	httputil.JSON(w, http.StatusOK, posts)
}

func (h *Handler) GetPostsAccount(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	if r.Method != "GET" {
		httputil.Error(w, http.StatusBadRequest, "Method Not Allowed")
		return
	}
	id := r.PathValue("id")
	userId, err := strconv.Atoi(id)
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, "Invalid user ID")
		return
	}

	nLimit := r.URL.Query().Get("limit")
	limit, err := strconv.Atoi(nLimit)
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, "Invalid number Limit")
		return
	}

	cursorCreatedAt := r.URL.Query().Get("cursorCreatedAt")

	cursorID := 0

	if cursorCreatedAt != "" {
		nCursorID := r.URL.Query().Get("cursorId")

		cursorID, err = strconv.Atoi(nCursorID)
		if err != nil {
			httputil.Error(w, http.StatusBadRequest, "Invalid cursor ID")
			return
		}
	}
	currentUserId := ctx.Value(utils.UserIdContextKey).(int)
	posts, err := h.svc.repo.GetPostsAccount(ctx, userId, currentUserId, limit, cursorCreatedAt, cursorID)
	if err != nil {
		httputil.Error(w, http.StatusInternalServerError, err.Error())
		return
	}

	httputil.JSON(w, http.StatusOK, posts)
}
