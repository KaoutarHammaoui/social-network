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


func (s *PostService) HandlePostAllowedUsers(ctx context.Context, post Post, users []int) error {
	currentUserId := ctx.Value(utils.UserIdContextKey).(int)
	if post.State == 2 {
		if len(users) == 0 {
			return errors.New("users is required for Private Post at least One User!!")
		}
		for _, userId := range users {
			isFollowing, err := s.userRepo.IsFollowing(ctx, currentUserId, userId)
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
			if _, err := s.repo.InsertPostAllowedUsers(ctx, &row); err != nil {
				return err
			}
		}
	}
	return nil
}
