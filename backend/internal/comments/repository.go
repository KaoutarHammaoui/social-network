package comments

import (
	"context"
	"database/sql"
)

type CommentsRepository struct {
	db *sql.DB
}

func NewCommentRepository(db *sql.DB) *CommentsRepository {
	return &CommentsRepository{db: db}
}

func (c *CommentsRepository) InsertComment(ctx context.Context, comment *Comment) (int64, error) {
	const query = `INSERT INTO comments (postId, userId, content, image) VALUES (?, ?, ?, ?)`
	res, err := c.db.ExecContext(ctx, query, &comment.PostId, &comment.UserId, &comment.Content, &comment.Image)
	if err != nil {
		return 0, err
	}
	lastId, err := res.LastInsertId()
	if err != nil {
		return 0, nil
	}
	return lastId, nil
}
func (c *CommentsRepository) GetCommentsByIdPost(ctx context.Context, postId, limit, offset int) ([]Comment, error) {
	comments := []Comment{}

	query := `
		SELECT id, postId, userId, content, image, createdAt 
		FROM comments 
		WHERE  postId = ? 
		ORDER BY createdAt
		limit ?
		offset ? 
	`
	rows, err := c.db.QueryContext(ctx, query, postId, limit, offset)
	if err != nil {
		return nil, err
	}
	for rows.Next() {
		comment := Comment{}
		if err := rows.Scan(&comment.Id, &comment.PostId, &comment.UserId, &comment.Content, &comment.Image, &comment.CreatedAt); err != nil {
			return nil, err
		}
		comments = append(comments, comment)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return comments, nil
}
