package posts

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"social/pkg/utils"
)

type PostRepository struct {
	db *sql.DB
}

func NewPostRepository(db *sql.DB) *PostRepository {
	return &PostRepository{db: db}
}

func (p *PostRepository) InsertPost(ctx context.Context, post *Post) (int64, error) {
	const query = `INSERT INTO posts(userId, title, content, image, state) VALUES (?, ?, ?, ?, ?)`
	res, err := p.db.ExecContext(ctx, query, &post.UserId, &post.Title, &post.Content, &post.Image, &post.State)
	if err != nil {
		return 0, err
	}
	postId, _ := res.LastInsertId()
	return postId, nil
}

func (p *PostRepository) GetPostById(ctx context.Context, id int) (Post, error) {
	post := Post{}
	query := `SELECT id, userId, title, content, image, state FROM posts WHERE id = ?`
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
	if count == 0 {
		return false, nil
	}
	return true, nil

}
func (p *PostRepository) TransactionPostAllowedUsers(ctx context.Context, post *Post, users []int) error {
	const qInsertPost = `INSERT INTO posts(userId, title, content, image, state) VALUES (?, ?, ?, ?, ?)`
	const qInsertAllowedUser = `INSERT INTO post_allowed_users(postId, userId) VALUES (?, ?)`
	const qcheckFollowing = `SELECT EXISTS(SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?)`
	var count int
	currentUserId, ok := ctx.Value(utils.UserIdContextKey).(int)
	if !ok || currentUserId == 0 {
		return errors.New("Unauthorized")
	}
	tx, err := p.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	for _, userId := range users {
		row := tx.QueryRowContext(ctx, qcheckFollowing, userId, currentUserId)
		err := row.Scan(&count)
		if err != nil {
			return err
		}
		if count == 0 {
			return errors.New(fmt.Sprintf("User %d must follow you to access this private post", userId))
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

func (p *PostRepository) GetPostsByUserId(ctx context.Context, userId, limit int, cursorCreatedAt string, cursorID int) ([]PostResponse, error) {
	posts := []PostResponse{}
	query := `
		SELECT COALESCE(u.nickname, ''), u.first_name, u.last_name, COALESCE(u.avatar_path, ''), p.id, p.userId, p.title, p.content, p.image, p.state, p.createdAt
		FROM users u INNER JOIN posts p 
		ON u.id = p.userId 
		WHERE u.id = ?
	`

	args := []interface{}{userId}

	if cursorCreatedAt != "" {
		query += `
		AND (
			datetime(p.createdAt) < datetime(?)
			OR (
				datetime(p.createdAt) = datetime(?)
				AND p.id < ?
			)
		)
		`
		args = append(args, cursorCreatedAt, cursorCreatedAt, cursorID)
	}

	query += `
		ORDER BY datetime(p.createdAt) DESC, p.id DESC
		LIMIT ?
	`
	args = append(args, limit)

	rows, err := p.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		post := PostResponse{}
		if err := rows.Scan(&post.NickName, &post.FirstName, &post.LastName, &post.Avatar, &post.Id, &post.UserId, &post.Title, &post.Content, &post.Image, &post.State, &post.CreatedAt); err != nil {
			return nil, err
		}
		posts = append(posts, post)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return posts, nil
}

func (p *PostRepository) GetAllowedPostsUser(ctx context.Context, userId int, limit int, cursorCreatedAt string, cursorID int) ([]PostResponse, error) {
	_, err := p.db.ExecContext(ctx, `
		DELETE FROM post_allowed_users
		WHERE NOT EXISTS (
			SELECT 1
			FROM posts p
			JOIN follows f ON f.following_id = p.userId
				AND f.follower_id = post_allowed_users.userId
			WHERE p.id = post_allowed_users.postId
		)
	`)
	if err != nil {
		return nil, err
	}

	posts := []PostResponse{}
	query := `
	SELECT
		COALESCE(u.nickname, ''),
		u.first_name,
		u.last_name,
		COALESCE(u.avatar_path, ''),
		p.id,
		p.userId,
		p.title,
		p.content,
		p.image,
		p.state,
		p.createdAt
	FROM posts p
	INNER JOIN users u ON u.id = p.userId
	WHERE
		(
			p.userId = ?
			OR p.state = 0
			OR (
				p.state = 1
				AND EXISTS (
					SELECT 1
					FROM follows f
					WHERE f.follower_id = ?
					AND f.following_id = p.userId
				)
			)
			OR (
				p.state = 2
				AND EXISTS (
					SELECT 1
					FROM post_allowed_users pau
					WHERE pau.postId = p.id
					AND pau.userId = ?
					AND EXISTS (
						SELECT 1
						FROM follows f
						WHERE f.follower_id = pau.userId
						AND f.following_id = p.userId
					)
				)
			)
		)
	`

	args := []interface{}{
		userId,
		userId,
		userId,
	}

	if cursorCreatedAt != "" {
		query += `
	AND (
		datetime(p.createdAt) < datetime(?)
		OR (
			datetime(p.createdAt) = datetime(?)
			AND p.id < ?
		)
	)
	`

		args = append(args, cursorCreatedAt, cursorCreatedAt, cursorID)
	}

	query += `
	ORDER BY p.createdAt DESC, p.id DESC
	LIMIT ?
	`

	args = append(args, limit)

	rows, err := p.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		post := PostResponse{}

		if err := rows.Scan(
			&post.NickName,
			&post.FirstName,
			&post.LastName,
			&post.Avatar,
			&post.Id,
			&post.UserId,
			&post.Title,
			&post.Content,
			&post.Image,
			&post.State,
			&post.CreatedAt,
		); err != nil {
			return nil, err
		}

		posts = append(posts, post)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return posts, nil
}

func (p *PostRepository) GetPostsAccount(ctx context.Context, userId, currentUserId int, limit int, cursorCreatedAt string, cursorID int) ([]PostResponse, error) {
	posts := []PostResponse{}
	query := `
	SELECT
		COALESCE(u.nickname, ''),
		u.first_name,
		u.last_name,
		COALESCE(u.avatar_path, ''),
		p.id,
		p.userId,
		p.title,
		p.content,
		p.image,
		p.state,
		p.createdAt
	FROM posts p
	INNER JOIN users u ON u.id = p.userId
	WHERE p.userId = ?
	AND (
		p.userId = ?
		OR p.state = 0
		OR (
			p.state = 1
			AND EXISTS (
				SELECT 1
				FROM follows f
				WHERE f.follower_id = ?
				AND f.following_id = p.userId
			)
		)
		OR (
			p.state = 2
			AND EXISTS (
				SELECT 1
				FROM post_allowed_users pau
				WHERE pau.postId = p.id
				AND pau.userId = ?
			)
		)
	)
	`

	args := []interface{}{userId, currentUserId, currentUserId, currentUserId}
	if cursorCreatedAt != "" {
		query += `
		AND (
			datetime(p.createdAt) < datetime(?)
			OR (
				datetime(p.createdAt) = datetime(?)
				AND p.id < ?
			)
		)
		`
		args = append(args, cursorCreatedAt, cursorCreatedAt, cursorID)
	}

	query += `
	ORDER BY p.createdAt DESC, p.id DESC
	LIMIT ?
	`
	args = append(args, limit)

	rows, err := p.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		post := PostResponse{}
		if err := rows.Scan(&post.NickName, &post.FirstName, &post.LastName, &post.Avatar, &post.Id, &post.UserId, &post.Title, &post.Content, &post.Image, &post.State, &post.CreatedAt); err != nil {
			return nil, err
		}
		posts = append(posts, post)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return posts, nil
}
