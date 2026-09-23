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

	//Extraire les données
	data := PostRequest{}
	data.Title = r.FormValue("title")
	data.Content = r.FormValue("content")
	state, err := strconv.Atoi(r.FormValue("state"))
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, "invalid state")
		return
	}
	data.State = state
	for _, user := range r.Form["users"] {
		id, err := strconv.Atoi(user)
		if err != nil {
			httputil.Error(w, http.StatusBadRequest, "invalid user id")
			return
		}

		data.Users = append(data.Users, id)
	}

	file, header, err := r.FormFile("myImage")
	if err != nil && !errors.Is(err, http.ErrMissingFile) {
		httputil.Error(w, http.StatusBadRequest, err.Error())
		return
	}
	defer file.Close()

	imagePath := ""
	if err == nil {
		defer file.Close()

		imagePath, err = h.svc.ValidateInputCreatePost(ctx, data, file, header)
		if err != nil {
			httputil.Error(w, http.StatusInternalServerError, err.Error())
			return
		}
	}

	post := Post{
		UserId:  ctx.Value(utils.UserIdContextKey).(int),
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
