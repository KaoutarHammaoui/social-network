package groups

import (
	"context"
	"fmt"
	"log"
	"mime/multipart"
	"time"

	"social/pkg/storage"
	"social/pkg/utils"
)

func saveUpload(ctx context.Context, image multipart.File, header *multipart.FileHeader) (string, error) {
	if image == nil {
		return "", nil
	}

	imageType, ok := ctx.Value(utils.UploadContextKey).(string)
	if !ok {
		return "", fmt.Errorf("%w: missing upload info", ErrInvalidInput)
	}

	imagePath, err := storage.SaveImage(image, header, imageType, "posts")
	if err != nil {
		log.Println("groups: image not saved: ", err)
		return "", err
	}
	return imagePath, nil
}

func (s *Service) CreateGroupPost(ctx context.Context, groupID int64, req CreateGroupPostRequest) (*GroupPost, error) {
	if _, err := s.requireMember(ctx, groupID); err != nil {
		return nil, err
	}

	req.Title = utils.CleanText(req.Title)
	if !IsValidTitle(req.Title) {
		return nil, fmt.Errorf("%w: title", ErrInvalidInput)
	}

	content := utils.CleanText(req.Content)

	if content == "" && req.Image == nil {
		return nil, fmt.Errorf("%w: content is required", ErrInvalidInput)
	}

	if len(content) > 3000 {
		return nil, fmt.Errorf("%w: content is too long ", ErrInvalidInput)
	}

	imagePath, err := saveUpload(ctx, req.Image, req.ImageHeader)
	if err != nil {
		return nil, err
	}

	post := &GroupPost{
		GroupID:   groupID,
		AuthorID:  userIDFromContext(ctx),
		Title:     req.Title,
		Content:   content,
		ImagePath: imagePath,
		CreatedAt: time.Now().Unix(),
	}
	if err := s.repo.CreateGroupPost(ctx, post); err != nil {
		if imagePath != "" {
			storage.DeleteImage(imagePath)
		}
		return nil, err
	}
	return post, nil
}

func (s *Service) ListGroupPosts(ctx context.Context, groupID int64, page string) ([]GroupPost, error) {
	if _, err := s.requireMember(ctx, groupID); err != nil {
		return nil, err
	}

	limit, offset, err := parsePagination(page)
	if err != nil {
		return nil, err
	}

	return s.repo.ListGroupPosts(ctx, groupID, limit, offset)
}

func (s *Service) GetGroupPost(ctx context.Context, groupID, postID int64) (*GroupPost, error) {
	if _, err := s.requireMember(ctx, groupID); err != nil {
		return nil, err
	}
	return s.repo.GetGroupPostByID(ctx, groupID, postID)
}

func (s *Service) CreateComment(ctx context.Context, groupID, postID int64, req CreateCommentRequest) (*Comment, error) {
	if _, err := s.requireMember(ctx, groupID); err != nil {
		return nil, err
	}

	// Make sure the post belongs to this group.
	if _, err := s.repo.GetGroupPostByID(ctx, groupID, postID); err != nil {
		return nil, err
	}

	content := utils.CleanText(req.Content)

	if content == "" && req.Image == nil {
		return nil, fmt.Errorf("%w: content is required", ErrInvalidInput)
	}

	if len(content) > 1000 {
		return nil, fmt.Errorf("%w: content is too long", ErrInvalidInput)
	}

	imagePath, err := saveUpload(ctx, req.Image, req.ImageHeader)
	if err != nil {
		return nil, err
	}

	comment := &Comment{
		PostID:    postID,
		AuthorID:  userIDFromContext(ctx),
		Content:   content,
		ImagePath: imagePath,
		CreatedAt: time.Now().Unix(),
	}
	if err := s.repo.CreateComment(ctx, comment); err != nil {
		if imagePath != "" {
			storage.DeleteImage(imagePath)
		}
		return nil, err
	}
	return comment, nil
}

func (s *Service) ListComments(ctx context.Context, groupID, postID int64, page string) ([]Comment, error) {
	if _, err := s.requireMember(ctx, groupID); err != nil {
		return nil, err
	}

	if _, err := s.repo.GetGroupPostByID(ctx, groupID, postID); err != nil {
		return nil, err
	}

	limit, offset, err := parsePagination(page)
	if err != nil {
		return nil, err
	}

	return s.repo.ListCommentsForPost(ctx, postID, limit, offset)
}
