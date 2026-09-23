package posts

import (
	"context"
	"database/sql"
	"errors"
	"social/pkg/utils"
)

type PostRepository struct {
	db *sql.DB
}

func NewPostRepository(db *sql.DB) *PostRepository {
	return &PostRepository{db: db}
}

func (p *PostRepository) InsertPost(ctx context.Context, post *Post) (int64, error) {
	const query = `INSERT INTO posts(userId, title, content, image, statePost) VALUES (?, ?, ?, ?, ?)`
	res, err := p.db.ExecContext(ctx, query, &post.UserId, &post.Title, &post.Content, &post.Image, &post.State)
	if err != nil {
		return 0, err
	}
	postId, _ := res.LastInsertId()
	return postId, nil
}

func (p *PostRepository) GetPostById(ctx context.Context, id int) (Post, error) {
	post := Post{}
	query := `SELECT id, userId, title, content, image, statePost FROM posts WHERE id = ?`
	if err := p.db.QueryRowContext(ctx, query, id).Scan(&post.Id, &post.UserId, &post.Title, &post.Content, &post.Image, &post.State); err != nil {
		return Post{}, err
	}
	return post, nil
}
func (p *PostRepository) CheckPostAllowedUsers(ctx context.Context, userId, postId int) (bool, error) {
	count := 0
	query := `SELECT COUNT(*) FROM post_allowed_users where userId = ? AND postId = ? `

	if err := p.db.QueryRowContext(ctx, query, userId, postId).Scan(&count); err != nil {
		return false, err
	}
	if count == 0 {return false, nil}
	return true, nil


}
func (p *PostRepository) TransactionPostAllowedUsers(ctx context.Context, post *Post, users []int) error {
	const qInsertPost = `INSERT INTO posts(userId, title, content, image, statePost) VALUES (?, ?, ?, ?, ?)`
	const qInsertAllowedUser = `INSERT INTO post_allowed_users(postId, userId) VALUES (?, ?)`
	const qcheckFollowing = `SELCET EXISTS(SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?)`
	var count int
	currentUserId := ctx.Value(utils.UserIdContextKey).(int)
	tx, err := p.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	for _, userId := range users {
		row := tx.QueryRowContext(ctx, qcheckFollowing, currentUserId, userId)
		err := row.Scan(&count)
		if err != nil {
			return err
		}
		if count == 0 {
			return errors.New("This User Should be freind with u to show him u private Post")
		}
	}

	res, err := tx.ExecContext(ctx, qInsertPost, &post.UserId, &post.Title, &post.Content, &post.Image, &post.State)
	if err != nil {
		return err
	}

	idPost, err := res.LastInsertId()
	if err != nil {
		return err
	}
	post.Id = int(idPost)

	for _, userId := range users {
		row := PostAllowedUsers{
			postId: post.Id,
			userId: userId,
		}
		_, err := tx.ExecContext(ctx, qInsertAllowedUser, row.postId, row.userId)
		if err != nil {
			return err
		}

	}
	return tx.Commit()
}
