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
	repo *PostRepository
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
	data := CreatePostRequest{}
	file, header, err := r.FormFile("myImage")
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, err.Error())
		return
	}
	if err := json.NewDecoder(r.Body).Decode(&data); err != nil {
		httputil.Error(w, http.StatusBadRequest, err.Error())
		return
	}

	imagePath, err := ValidateInputCreatePost(ctx, data, file, header); 
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, err.Error())
		return
	}
	//Private Post === 2 
	if data.State == 2 {

	}
	post := Post{
		UserId: ctx.Value(utils.UserIdContextKey).(int),
		Title: data.Title,
		Content: data.Content,
		Image: imagePath,
		State: data.State,
	}
	if _, err := h.repo.InsertPost(ctx, &post); err != nil {
		err = storage.DeleteImage(imagePath)
		httputil.Error(w, http.StatusInternalServerError, err.Error())
		return
	}
	

}





func ValidateInputCreatePost(ctx context.Context, data CreatePostRequest, file multipart.File, header *multipart.FileHeader) (string, error) {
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
		return "",users.ErrMissingUploadContext
	}

	imagePath, err := storage.SaveImage(file, header, imageExtension,  "posts"); 
	if err != nil {
		return "", err
	}
	return imagePath, nil
}
