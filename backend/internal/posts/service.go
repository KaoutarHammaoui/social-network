package posts

import (
	"context"
	"errors"
	"mime/multipart"

	"social/pkg/storage"
	"social/pkg/utils"
)

type PostService struct {
	repo *PostRepository
}

func NewPostService(repo *PostRepository) *PostService {
	return &PostService{
		repo: repo,
	}
}

func (s *PostService) ValidateInputCreatePost(ctx context.Context, data PostRequest, file multipart.File, header *multipart.FileHeader) (string, error) {
	data.Title = utils.CleanText(data.Title)
	data.Content = utils.CleanText(data.Content)

	if utils.CleanText(data.Title) == "" || utils.CleanText(data.Content) == "" {
		return "", errors.New("fields is required")
	}
	if len(data.Title) > 100 {
		return "", errors.New("Title must not exceed 100 characters")
	}
	if len(data.Content) > 3000 {
		return "", errors.New("Content must not exceed 100 characters")
	}
	if file == nil || header == nil {
		return "", nil
	}

	imageExtension := ctx.Value(utils.UploadContextKey).(string)

	imagePath, err := storage.SaveImage(file, header, imageExtension, "posts")
	if err != nil {
		return "", err
	}
	return imagePath, nil
}
