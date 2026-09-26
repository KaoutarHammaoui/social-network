package groups

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
)

func nullIfEmpty(path string) any {
	if path == "" {
		return nil
	}
	return path
}

func (r *Repository) CreateGroupPost(ctx context.Context, post *GroupPost) error {
	query := `
		INSERT INTO group_posts (
			group_id,
			user_id,
			title,
			content,
			image_path,
			created_at
		) VALUES (?, ?, ?, ?, ?, ?)
	`

	result, err := r.db.ExecContext(
		ctx,
		query,
		post.GroupID,
		post.AuthorID,
		post.Title,
		post.Content,
		nullIfEmpty(post.ImagePath),
		post.CreatedAt,
	)
	if err != nil {
		return fmt.Errorf("groups: create group post: %w", err)
	}

	id, err := result.LastInsertId()
	if err != nil {
		return fmt.Errorf("groups: create group post id: %w", err)
	}
	post.ID = id

	return nil
}

func (r *Repository) ListGroupPosts(ctx context.Context, groupID int64, limit, offset int) ([]GroupPost, error) {
	query := `SELECT p.id, p.group_id, p.user_id, u.first_name, u.last_name, COALESCE(u.nickname, ''), COALESCE(u.avatar_path, ''),
				p.title, p.content, COALESCE(p.image_path, ''), p.created_at
			FROM group_posts p
			JOIN users u ON u.id = p.user_id
			WHERE p.group_id = ?
			ORDER BY p.created_at DESC
			LIMIT ? OFFSET ?`

	rows, err := r.db.QueryContext(ctx, query, groupID, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("groups: list group posts: %w", err)
	}
	defer rows.Close()

	posts := make([]GroupPost, 0)
	for rows.Next() {
		var post GroupPost
		if err := rows.Scan(
			&post.ID,
			&post.GroupID,
			&post.AuthorID,
			&post.FirstName,
			&post.LastName,
			&post.Username,
			&post.AvatarPath,
			&post.Title,
			&post.Content,
			&post.ImagePath,
			&post.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("groups: scan group post: %w", err)
		}
		posts = append(posts, post)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("groups: iterate group posts: %w", err)
	}
	return posts, nil
}

func (r *Repository) GetGroupPostByID(ctx context.Context, groupID, postID int64) (*GroupPost, error) {
	query := `SELECT p.id, p.group_id, p.user_id, u.first_name, u.last_name, COALESCE(u.nickname, ''), COALESCE(u.avatar_path, ''),
				p.title, p.content, COALESCE(p.image_path, ''), p.created_at
			FROM group_posts p
			JOIN users u ON u.id = p.user_id
			WHERE p.group_id = ? AND p.id = ?`

	var post GroupPost
	err := r.db.QueryRowContext(ctx, query, groupID, postID).Scan(
		&post.ID,
		&post.GroupID,
		&post.AuthorID,
		&post.FirstName,
		&post.LastName,
		&post.Username,
		&post.AvatarPath,
		&post.Title,
		&post.Content,
		&post.ImagePath,
		&post.CreatedAt,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, fmt.Errorf("%w: group post not found", ErrNotFound)
	}
	if err != nil {
		return nil, fmt.Errorf("groups: get group post: %w", err)
	}
	return &post, nil
}

func (r *Repository) CreateComment(ctx context.Context, comment *Comment) error {
	query := `
		INSERT INTO group_comments (
			post_id,
			user_id,
			content,
			image_path,
			created_at
		) VALUES (?, ?, ?, ?, ?)
	`

	result, err := r.db.ExecContext(
		ctx,
		query,
		comment.PostID,
		comment.AuthorID,
		comment.Content,
		nullIfEmpty(comment.ImagePath),
		comment.CreatedAt,
	)
	if err != nil {
		return fmt.Errorf("groups: create comment: %w", err)
	}

	id, err := result.LastInsertId()
	if err != nil {
		return fmt.Errorf("groups: create comment id: %w", err)
	}
	comment.ID = id

	return nil
}

func (r *Repository) ListCommentsForPost(ctx context.Context, postID int64, limit, offset int) ([]Comment, error) {
	query := `SELECT c.id, c.post_id, c.user_id, u.first_name, u.last_name, COALESCE(u.nickname, ''), COALESCE(u.avatar_path, ''),
				CAST(c.content AS TEXT), COALESCE(c.image_path, ''), c.created_at
			FROM group_comments c
			JOIN users u ON u.id = c.user_id
			WHERE c.post_id = ?
			ORDER BY c.created_at ASC
			LIMIT ? OFFSET ?`

	rows, err := r.db.QueryContext(ctx, query, postID, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("groups: list comments: %w", err)
	}
	defer rows.Close()

	comments := make([]Comment, 0)
	for rows.Next() {
		var comment Comment
		if err := rows.Scan(
			&comment.ID,
			&comment.PostID,
			&comment.AuthorID,
			&comment.FirstName,
			&comment.LastName,
			&comment.Username,
			&comment.AvatarPath,
			&comment.Content,
			&comment.ImagePath,
			&comment.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("groups: scan comment: %w", err)
		}
		comments = append(comments, comment)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("groups: iterate comments: %w", err)
	}
	return comments, nil
}
