package users

import (
	"context"
	"database/sql"
	"fmt"
	"log"
)

type UserRepository struct {
	db *sql.DB
}

func NewUserRepository(db *sql.DB) *UserRepository {
	return &UserRepository{db: db}
}

func (r *UserRepository) CreateUser(ctx context.Context, user *User) error {
	_, err := r.db.ExecContext(ctx, `INSERT INTO users (
				email, 
				password_hash, 
				first_name, 
				last_name, 
				date_of_birth, 
				gender,
				nickname,
				avatar_path,
				about_me,
				is_public
			) 
			VALUES (?, ?, ?, ?, ?, ?, NULLIF(?,''),?, ?, ?)`,
		user.Email,
		user.PasswordHash,
		user.FirstName,
		user.LastName,
		user.DateOfBirth,
		user.Gender,
		user.Nickname,
		user.AvatarURL,
		user.AboutMe,
		user.IsPublic)

	return err
}

func (r *UserRepository) UserExists(ctx context.Context, userId int) (bool, error) {
	// TODO:check user exist
	var exists bool
	err := r.db.QueryRowContext(ctx, `
		SELECT EXISTS (SELECT id FROM users WHERE id=?)
	`, userId).Scan(&exists)
	if err != nil {
		return false, err
	}
	return exists, nil
}

func (r *UserRepository) GetUserById(ctx context.Context, id int) (*User, error) {
	row := r.db.QueryRowContext(ctx, `
		SELECT 
			id, 
			email, 
			first_name, 
			last_name, 
			date_of_birth, 
			avatar_path, 
			nickname, 
			gender, 
			about_me, 
			is_public, 
			created_at 
		FROM users 
		WHERE id = ?`, id)
	var user User
	err := row.Scan(
		&user.ID,
		&user.Email,
		&user.FirstName,
		&user.LastName,
		&user.DateOfBirth,
		&user.AvatarURL,
		&user.Nickname,
		&user.Gender,
		&user.AboutMe,
		&user.IsPublic,
		&user.CreatedAt,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}

	return &user, nil
}

func (r *UserRepository) GetBasicUserById(ctx context.Context, id int) (*UserBasic, error) {
	row := r.db.QueryRowContext(ctx, `
		SELECT 
			id, 
			first_name, 
			last_name, 
			avatar_path, 
			nickname, 
		FROM users 
		WHERE id = ?`, id)
	var user UserBasic
	err := row.Scan(
		&user.ID,
		&user.FirstName,
		&user.LastName,
		&user.AvatarURL,
		&user.Nickname,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}

	return &user, nil
}

func (r *UserRepository) ListUsers(ctx context.Context, id int) (*UserBasic, error) {
	row := r.db.QueryRowContext(ctx, `
		SELECT 
			id, 
			first_name, 
			last_name, 
			avatar_path, 
			nickname, 
		FROM users 
		WHERE id = ?`, id)
	var user UserBasic
	err := row.Scan(
		&user.ID,
		&user.FirstName,
		&user.LastName,
		&user.AvatarURL,
		&user.Nickname,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}

	return &user, nil
}

func (r *UserRepository) SearchUsers(ctx context.Context, searchQuery []string, limit, offset int) ([]UserBasic, error) {
	// 1. Prepare query with LIKE pattern matching and pagination params.
	// Note: Removed the trailing comma after `nickname` from your original snippet.
	query := `
		SELECT 
			id, 
			first_name, 
			last_name, 
			avatar_path, 
			nickname 
		FROM users 
		WHERE 
			nickname LIKE ? 
			OR first_name LIKE ? 
			OR first_name LIKE ? 
			OR last_name LIKE ?
			OR last_name LIKE ?
		ORDER BY id ASC
		LIMIT ? OFFSET ?`

	// 2. Format the wildcard search parameter (%query%)
	nicknamePattern := searchQuery[0] + "%"
	namePattern1 := searchQuery[0] + "%"
	namePattern2 := searchQuery[1] + "%"

	// 3. Execute query with multiple rows expected
	rows, err := r.db.QueryContext(ctx, query, nicknamePattern, namePattern1, namePattern2, namePattern1, namePattern2, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("failed to query users: %w", err)
	}
	defer rows.Close()

	var users []UserBasic

	// 4. Iterate through result rows
	for rows.Next() {
		var user UserBasic
		err := rows.Scan(
			&user.ID,
			&user.FirstName,
			&user.LastName,
			&user.AvatarURL,
			&user.Nickname,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan user row: %w", err)
		}
		users = append(users, user)
	}

	// 5. Check for any iteration error
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("error during row iteration: %w", err)
	}

	return users, nil
}

func (r *UserRepository) GetUserByIdentifier(ctx context.Context, identifier string) (*User, error) {
	row := r.db.QueryRowContext(ctx, `
		SELECT 
			id, 
			email, 
			nickname, 
			password_hash 
		FROM users 
		WHERE 
			email = ? 
			OR 
			nickname = ?`, identifier, identifier)

	var user User
	err := row.Scan(
		&user.ID,
		&user.Email,
		&user.Nickname,
		&user.PasswordHash,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}

	return &user, nil
}

func (r *UserRepository) EmailExists(ctx context.Context, email string) (bool, error) {
	var exists bool
	err := r.db.QueryRowContext(ctx, `
		SELECT EXISTS(
			SELECT 1 
			FROM users 
			WHERE email = ?)`, email).Scan(&exists)
	if err != nil {
		log.Println("DB ERR ===== ", err)
		return false, err
	}

	return exists, nil
}

func (r *UserRepository) NicknameExists(ctx context.Context, nickname string) (bool, error) {
	var exists bool
	err := r.db.QueryRowContext(ctx, `
		SELECT EXISTS(
			SELECT 1 
			FROM users 
			WHERE nickname = ?)`, nickname).Scan(&exists)
	if err != nil {
		return false, err
	}

	return exists, nil
}

// TODO: Query to update user profile (nickname, avatar, privacy, about_me)
func (r *UserRepository) UpdateUserProfile(ctx context.Context, userId int, user *User) error {
	// Implement the logic to update a user's profile in the database.
	return nil
}

// SESSION MANAGEMENT
func (r *UserRepository) CreateSession(ctx context.Context, session *Session) error {
	_, err := r.db.ExecContext(ctx, `
		INSERT INTO sessions (id, user_id, expires_at) 
		VALUES (?, ?, ?)`,
		session.ID,
		session.UserID,
		session.ExpiresAt)

	return err
}

func (r *UserRepository) GetSessionById(ctx context.Context, sessionId string) (*Session, error) {
	row := r.db.QueryRowContext(ctx, `
		SELECT id, user_id, expires_at 
		FROM sessions 
		WHERE id = ?`, sessionId)

	var session Session

	err := row.Scan(
		&session.ID,
		&session.UserID,
		&session.ExpiresAt,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}

	return &session, nil
}

func (r *UserRepository) DeleteSession(ctx context.Context, userId int) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM sessions WHERE user_id = ?`, userId)
	return err
}

// FOLLOW_REQUEST MANAGEMENT
func (r *UserRepository) CreateFollowRequest(ctx context.Context, senderId, receiverId int) error {
	// Implement the logic to retrieve a user by email from the database.
	// Use r.db to execute the SQL query.
	_, err := r.db.ExecContext(ctx, `INSERT INTO follow_requests (sender_id,receiver_id)
		VALUES (?, ?)`,
		senderId,
		receiverId,
	)
	return err
}

func (r *UserRepository) GetFollowRequest(ctx context.Context, senderId, receiverId int) (*FollowRequest, error) {
	// Implement the logic to retrieve a user by email from the database.
	// Use r.db to execute the SQL query.
	row := r.db.QueryRowContext(ctx, `
		SELECT id, sender_id, receiver_id, created_at 
		FROM follow_requests 
		WHERE sender_id = ? AND receiver_id = ?`, senderId, receiverId)
	var followRequest FollowRequest
	err := row.Scan(
		&followRequest.ID,
		&followRequest.SenderID,
		&followRequest.ReceiverID,
		&followRequest.CreatedAt,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	return &followRequest, nil
}

func (r *UserRepository) DeleteFollowRequest(ctx context.Context, senderId, receiverId int) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM follow_requests WHERE sender_id = ? AND receiver_id = ?`, senderId, receiverId)
	return err
}

// FOLLOW MANAGEMENT

// CreateFollow uses Transactions to create the follow row and delete the request.
// If one fail to execute the function will return an error and rollBack
func (r *UserRepository) CreateFollowFromRequest(ctx context.Context, followerId, followingId int) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}

	defer tx.Rollback()

	// Insert into follows
	_, err = tx.ExecContext(ctx, `INSERT INTO follows (follower_id, following_id) VALUES (?, ?)`, followerId, followingId)
	if err != nil {
		return err
	}

	// Delete from follow Request
	_, err = r.db.ExecContext(ctx, `DELETE FROM follow_requests WHERE sender_id = ? AND receiver_id = ?`, followerId, followingId)
	if err != nil {
		return err
	}

	return tx.Commit()
}

func (r *UserRepository) CreateFollow(ctx context.Context, followerId, followingId int) error {
	// Insert into follows
	_, err := r.db.ExecContext(ctx, `INSERT INTO follows (follower_id, following_id) VALUES (?, ?)`, followerId, followingId)
	if err != nil {
		return err
	}
	return nil
}

func (r *UserRepository) DeleteFollow(ctx context.Context, followerId, followingId int) (bool, error) {
	res, err := r.db.ExecContext(ctx, `DELETE FROM follows WHERE follower_id = ? AND following_id = ?`, followerId, followingId)
	if err != nil {
		return false, err
	}

	rows, err := res.RowsAffected()
	if err != nil {
		return false, err
	}
	return rows > 0, nil
}

func (r *UserRepository) IsFollowing(ctx context.Context, followerId, followingId int) (bool, error) {
	row := r.db.QueryRowContext(ctx, `
		SELECT EXISTS( 
		SELECT 1
		FROM follows 
		WHERE follower_id = ? AND following_id = ?)`, followerId, followingId)
	var count int
	err := row.Scan(&count)
	if err != nil {
		return false, err
	}
	if count > 0 {
		return true, nil
	}
	return false, nil
}

func (r *UserRepository) GetFollowers(ctx context.Context, userId int) ([]*UserBasic, error) {
	// Implement the logic to retrieve a user's followers from the database.
	// Use r.db to execute the SQL query.
	rows, err := r.db.QueryContext(ctx, `
		SELECT u.id, u.first_name, u.last_name, u.avatar_path, u.nickname
		FROM users u
		INNER JOIN follows f ON u.id = f.follower_id
		WHERE f.following_id = ?`, userId)
	if err != nil {
		return nil, err
	}

	defer rows.Close()

	followers := make([]*UserBasic, 0)

	for rows.Next() {
		var user UserBasic
		err := rows.Scan(
			&user.ID,
			&user.FirstName,
			&user.LastName,
			&user.AvatarURL,
			&user.Nickname,
		)
		if err != nil {
			return nil, err
		}
		followers = append(followers, &user)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return followers, nil
}

func (r *UserRepository) GetFollowing(ctx context.Context, userId int) ([]*UserBasic, error) {
	// Implement the logic to retrieve a user's following from the database.
	// Use r.db to execute the SQL query.
	rows, err := r.db.QueryContext(ctx, `
		SELECT u.id, u.first_name, u.last_name, u.avatar_path, u.nickname
		FROM users u
		INNER JOIN follows f ON u.id = f.following_id
		WHERE f.follower_id = ?`, userId)
	if err != nil {
		return nil, err
	}

	defer rows.Close()

	following := make([]*UserBasic, 0)

	for rows.Next() {
		var user UserBasic
		err := rows.Scan(
			&user.ID,
			&user.FirstName,
			&user.LastName,
			&user.AvatarURL,
			&user.Nickname,
		)
		if err != nil {
			return nil, err
		}
		following = append(following, &user)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return following, nil
}
