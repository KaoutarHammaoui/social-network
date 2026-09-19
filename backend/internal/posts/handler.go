package posts

import (
	"encoding/json"
	"net/http"
	"social/pkg/httputil"
	"social/pkg/storage"
	"social/pkg/utils"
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
	file, header, err := r.FormFile("myImage")
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, err.Error())
		return
	}
	if err := json.NewDecoder(r.Body).Decode(&data); err != nil {
		httputil.Error(w, http.StatusBadRequest, err.Error())
		return
	}
	imagePath, err := h.svc.ValidateInputCreatePost(ctx, data, file, header)
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, err.Error())
		return
	}

	post := Post{
		UserId:  ctx.Value(utils.UserIdContextKey).(int),
		Title:   data.Title,
		Content: data.Content,
		Image:   imagePath,
		State:   data.State,
	}
	if postId, err := h.svc.repo.InsertPost(ctx, &post); err != nil {
		post.Id = int(postId)
		err = storage.DeleteImage(imagePath)
		httputil.Error(w, http.StatusInternalServerError, err.Error())
		return
	}
	if err := h.svc.HandlePostAllowedUsers(ctx, post, data.users); err != nil {
		h.svc.repo.DeletePostById(ctx, post.Id) //CHECK
		httputil.Error(w, http.StatusBadRequest, err.Error())
		return
	}

}
