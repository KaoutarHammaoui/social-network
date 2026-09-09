package groups

import (
	"context"
	"errors"
)

var ErrNotImplemented = errors.New("not implemented")

// CreateGroupPost inserts a group post. TODO: SQL + tables.
func (r *Repository) CreateGroupPost(ctx context.Context, post *GroupPost) error {
	return ErrNotImplemented
}

// ListGroupPosts fetches a group's posts. TODO: SQL + tables.
func (r *Repository) ListGroupPosts(ctx context.Context, groupID string) ([]GroupPost, error) {
	return nil, ErrNotImplemented
}

// GetGroupPostByID fetches one group post. TODO: SQL + tables.
func (r *Repository) GetGroupPostByID(ctx context.Context, groupID, postID string) (*GroupPost, error) {
	return nil, ErrNotImplemented
}

// CreateComment inserts a comment on a group post. TODO: SQL + tables.
func (r *Repository) CreateComment(ctx context.Context, comment *Comment) error {
	return ErrNotImplemented
}

// ListCommentsForPost fetches a post's comments. TODO: SQL + tables.
func (r *Repository) ListCommentsForPost(ctx context.Context, postID string) ([]Comment, error) {
	return nil, ErrNotImplemented
}
