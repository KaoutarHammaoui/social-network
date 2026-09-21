package posts

import (
	"context"
	"errors"
	"mime/multipart"
	"social/internal/users"
	"social/pkg/storage"
	"social/pkg/utils"
	"strings"
)

type PostService struct {
	repo     *PostRepository
	userRepo *users.UserRepository
}

func NewPostService(repo *PostRepository, userService *users.UserRepository) *PostService {
	return &PostService{
		repo:     repo,
		userRepo: userService,
	}
}

func (s *PostService) ValidateInputCreatePost(ctx context.Context, data PostRequest, file multipart.File, header *multipart.FileHeader) (string, error) {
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


