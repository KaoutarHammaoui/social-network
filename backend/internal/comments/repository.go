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

func (c *CommentsRepository) GetCommentsByIdPost(
	ctx context.Context,
	postId, limit, cursorID int,
	cursorCreatedAt string,
) ([]CommentResponse, error) {

	comments := []CommentResponse{}

	query := `
    SELECT
        c.id,
        c.postId,
        c.userId,
        COALESCE(u.nickname, ''),
        u.first_name,
        u.last_name,
        u.avatar_path,
        c.content,
        c.image,
        c.createdAt
    FROM comments c
    INNER JOIN users u ON u.id = c.userId
    WHERE c.postId = ?
`

	args := []interface{}{postId}

	if cursorCreatedAt != "" {
		query += `
            AND (
                datetime(c.createdAt) < datetime(?)
                OR (
                    datetime(c.createdAt) = datetime(?)
                    AND c.id < ?
                )
            )
        `

		args = append(args, cursorCreatedAt, cursorCreatedAt, cursorID)
	}

	query += `
        ORDER BY datetime(c.createdAt) DESC, c.id DESC
        LIMIT ?
    `

	args = append(args, limit)

	rows, err := c.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		comment := CommentResponse{}

		if err := rows.Scan(
			&comment.Id,
			&comment.PostId,
			&comment.UserId,
			&comment.NickName,
			&comment.FirstName,
			&comment.LastName,
			&comment.Avatar,
			&comment.Content,
			&comment.Image,
			&comment.CreatedAt,
		); err != nil {
			return nil, err
		}

		comments = append(comments, comment)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return comments, nil
}

func (c *CommentsRepository) GetCountCommentsByPost(ctx context.Context, postId int) (int, error) {
	const query = `SELECT COUNT(*) FROM comments WHERE postId = ?`
	count := 0

	if err := c.db.QueryRowContext(ctx, query, postId).Scan(&count); err != nil {
		return count, err
	}
	return count, nil

}
