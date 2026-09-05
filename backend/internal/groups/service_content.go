package groups

import (
	"context"
)

// CreateGroupPost covers POST /api/groups/{id}/posts.
func (s *Service) CreateGroupPost(ctx context.Context, groupID string, req CreateGroupPostRequest) (*GroupPost, error) {
	return nil, ErrNotImplemented
}

// ListGroupPosts covers GET /api/groups/{id}/posts.
func (s *Service) ListGroupPosts(ctx context.Context, groupID string) ([]GroupPost, error) {
	return nil, ErrNotImplemented
}

// GetGroupPost covers GET /api/groups/{id}/posts/{postId}.
func (s *Service) GetGroupPost(ctx context.Context, groupID, postID string) (*GroupPost, error) {
	return nil, ErrNotImplemented
}

// CreateComment covers POST /api/groups/{id}/posts/{postId}/comments.
func (s *Service) CreateComment(ctx context.Context, groupID, postID string, req CreateCommentRequest) (*Comment, error) {
	return nil, ErrNotImplemented
}

// ListComments covers GET /api/groups/{id}/posts/{postId}/comments.
func (s *Service) ListComments(ctx context.Context, groupID, postID string) ([]Comment, error) {
	return nil, ErrNotImplemented
}
