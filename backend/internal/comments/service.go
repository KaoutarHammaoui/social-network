
package comments

import (
	"context"
	"errors"
	"mime/multipart"
	"social/internal/posts"
	"social/internal/users"
	"social/pkg/storage"
	"social/pkg/utils"
	"strings"
)

type CommentService struct {
	repo     *CommentsRepository
	postRepo *posts.PostRepository
	userRepo *users.UserRepository
}

func NewCommentService(repo *CommentsRepository, postRepo *posts.PostRepository, userRepo *users.UserRepository) *CommentService {
	return &CommentService{
		repo:     repo,
		postRepo: postRepo,
		userRepo: userRepo,
	}
}

func (c *CommentService) ValidateInputCreateComment(ctx context.Context, data CommentRequest, file multipart.File, header *multipart.FileHeader) (string, error) {
	data.Content = strings.TrimSpace(data.Content)

	if len(data.Content) > 1500 {
		return "", errors.New("The content must not exceed 1,500 characters")
	}

	if file == nil || header == nil {
		return "", nil
	}

	imageExtension, ok := ctx.Value(utils.UploadContextKey).(string)
	if !ok {
		return "", users.ErrMissingUploadContext
	}
	imagePath, err := storage.SaveImage(file, header, imageExtension, "comments")
	if err != nil {
		return "", err
	}
	return imagePath, nil
}

func (c *CommentService) CheckUserCommentPost(ctx context.Context, postId int) error {
	userIdComment, ok := ctx.Value(utils.UserIdContextKey).(int)
	if !ok || userIdComment == 0 {
		return errors.New("Unauthorized")
	}
	post, err := c.postRepo.GetPostById(ctx, postId)
	if err != nil {
		return err
	}
	userIdPost := post.UserId

	state := post.State

	if userIdComment == post.UserId {
		return nil
	}
	if state == 0 {
		return nil
	}
	if state == 1 {
		check, err := c.userRepo.IsFollowing(ctx, userIdComment, userIdPost)
		if err != nil {
			return err
		}
		if !check {
			return errors.New("This User cannot comment This Almost Private Post")
		}
	}
	if state == 2 {
		check, err := c.postRepo.CheckPostAllowedUsers(ctx, userIdComment, postId)
		if err != nil {
			return err
		}
		if !check {
			return errors.New("This User cannot comment This Private Post")
		}
	}
	return nil
}
