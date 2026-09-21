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

func (c *CommentsRepository) InsertComment(ctx context.Context, comment *Comment) (int64, error){
	const query = `INSERT INTO comments (postId, userId, content, image) VALUES (?, ?, ?, ?)`;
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