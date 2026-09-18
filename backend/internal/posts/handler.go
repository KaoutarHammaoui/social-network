package posts

import (
	"context"
	"encoding/json"
	"errors"
	"mime/multipart"
	"net/http"
	"social/internal/users"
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
	imagePath, err := h.ValidateInputCreatePost(ctx, data, file, header)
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
	if err := h.HandlePostAllowedUsers(ctx, post, data.users); err != nil {
		h.svc.repo.DeletePostById(ctx, post.Id) //CHECK
		httputil.Error(w, http.StatusBadRequest, err.Error())
		return
	}

}

func (h *Handler) HandlePostAllowedUsers(ctx context.Context, post Post, users []int) error {
	currentUserId := ctx.Value(utils.UserIdContextKey).(int)
	if post.State == 2 {
		if len(users) == 0 {
			return errors.New("users is required for Private Post at least One User!!")
		}
		for _, userId := range users {
			isFollowing, err := h.svc.userRepo.IsFollowing(ctx, currentUserId, userId)
			if err != nil {
				return err
			}
			if !isFollowing {
				return errors.New("This User is Not in Section Followers")
			}
			row := PostAllowedUsers{
				postId: post.Id,
				userId: currentUserId,
			}
			if _, err := h.svc.repo.InsertPostAllowedUsers(ctx, &row); err != nil {
				return err
			}
		}
	}
	return nil
}

func (h *Handler) ValidateInputCreatePost(ctx context.Context, data PostRequest, file multipart.File, header *multipart.FileHeader) (string, error) {
	data.Title = strings.TrimSpace(data.Title)
	data.Content = strings.TrimSpace(data.Content)

	if strings.TrimSpace(data.Title) == "" || strings.TrimSpace(data.Content) == "" {
		return "", errors.New("fields is required")
	}
	if len(data.Title) > 100 {
		return "", errors.New("Title must not exceed 100 characters")
	}
	if len(data.Content) > 3000 {
		return "", errors.New("Content must not exceed 100 characters")
	}
	imageExtension, ok := ctx.Value(utils.UploadContextKey).(string)
	if !ok {
		return "", users.ErrMissingUploadContext
	}
	imagePath, err := storage.SaveImage(file, header, imageExtension, "posts")
	if err != nil {
		return "", err
	}
	return imagePath, nil
}
