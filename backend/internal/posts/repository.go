package posts

import (
	"context"
	"database/sql"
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

func (p *PostRepository) GetAllPostsUser(ctx context.Context, userId int) ([]Post, error) {
	posts := []Post{}
	const query = `SELECT id, userId, title, content, image, state, created_At FROM posts WHERE userId = ?`
	rows, err := p.db.QueryContext(ctx, query, userId)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		post := Post{}
		if err := rows.Scan(&post.Id, &post.UserId, &post.Title, &post.Content, &post.Image, &post.State, &post.CreatedAt); err != nil {
			return nil, err
		}
		posts = append(posts, post)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return posts, nil
}

func (p *PostRepository) InsertPostAllowedUsers(ctx context.Context, row *PostAllowedUsers) (int64, error) {
	query := `INSERT INTO post_allowed_users(postId, userId) VALUES (?, ?)`
	res, err := p.db.ExecContext(ctx, query, row.postId, row.userId)
	if err != nil {
		return 0, err
	}
	lastId, _ := res.LastInsertId()
	return lastId, nil
}

func (p *PostRepository) DeletePostById(ctx context.Context, postId int) error {
	query := "DELETE FROM posts WHERE id = ?"
	if _, err := p.db.ExecContext(ctx, query, postId); err != nil {
		return  err
	}
	return nil
}