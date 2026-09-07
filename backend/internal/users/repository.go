package users

import (
	"context"
	"database/sql"
)

type UserRepository struct {
	db *sql.DB
}

func NewUserRepository(db *sql.DB) *UserRepository {
	return &UserRepository{db: db}
}

func (r *UserRepository) CreateUser(user *User) error {
	_, err := r.db.Exec(`INSERT INTO users (
				email, 
				password_hash, 
				last_name, 
				first_name, 
				last_name, 
				date_of_birth, 
				gender,
				nickname,
				avatar_path,
				about_me,
				is_public,
				created_at
			) 
			VALUES (?, ?, ?, ?, ?, ?, ?,?, ?, ?, ?, ?)`,
		user.Email,
		user.PasswordHash,
		user.LastName,
		user.FirstName,
		user.LastName,
		user.DateOfBirth,
		user.Gender,
		user.Nickname,
		user.AvatarURL,
		user.AboutMe,
		user.IsPublic,
		user.CreatedAt)

	return err
}

func (r *UserRepository) GetUserById(id string) (*User, error) {
	// Implement the logic to retrieve a user by ID from the database.
	// Use r.db to execute the SQL query.

	row := r.db.QueryRow(`
		SELECT 
			id, 
			email, 
			first_name, 
			last_name, 
			date_of_birth, 
			avatar_url, 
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

func (r *UserRepository) GetUserByIdentifier(ctx context.Context, identifier string) (*User, error) {
	row := r.db.QueryRowContext(ctx,`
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
	err:= row.Scan(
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

func (r *UserRepository) UpdateUserProfile(userId int) error {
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

func (r *UserRepository) DeleteSession(ctx context.Context, sessionId string) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM sessions WHERE id = ?`, sessionId)
	return err
}

// FOLLOW_REQUEST MANAGEMENT
func (r *UserRepository) CreateFollowRequest(senderId, receiverId int) error {
	// Implement the logic to retrieve a user by email from the database.
	// Use r.db to execute the SQL query.
	return nil
}

func (r *UserRepository) GetFollowRequest(senderId, receiverId int) (*FollowRequest, error) {
	// Implement the logic to retrieve a user by email from the database.
	// Use r.db to execute the SQL query.
	row := r.db.QueryRow(`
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

func (r *UserRepository) DeleteFollowRequest(senderId, receiverId int) error {
	// Implement the logic to retrieve a user by email from the database.
	// Use r.db to execute the SQL query.
	_, err := r.db.Exec(`DELETE FROM follow_requests WHERE sender_id = ? AND receiver_id = ?`, senderId, receiverId)
	return err
}

// FOLLOW MANAGEMENT
func (r *UserRepository) CreateFollow(followerId, followingId int) error {
	// Implement the logic to create a follow relationship in the database.
	// Use r.db to execute the SQL query.
	_, err := r.db.Exec(`INSERT INTO follows (follower_id, following_id) VALUES (?, ?)`, followerId, followingId)
	return err
}

func (r *UserRepository) DeleteFollow(followerId, followingId int) error {
	// Implement the logic to delete a follow relationship from the database.
	// Use r.db to execute the SQL query.
	_, err := r.db.Exec(`DELETE FROM follows WHERE follower_id = ? AND following_id = ?`, followerId, followingId)
	return err
}

// func (r *UserRepository) HasFollowRequest(senderId, receiverId int) (*FollowRequest, error) {
// 	// Implement the logic to retrieve a follow request from the database.
// 	// Use r.db to execute the SQL query.
// 	row:= r.db.QueryRow(`
// 		SELECT id, sender_id, receiver_id, created_at
// 		FROM follow_requests
// 		WHERE sender_id = ? AND receiver_id = ?`, senderId, receiverId)
// 	var followRequest FollowRequest
// 	err := row.Scan(
// 		&followRequest.ID,
// 		&followRequest.SenderID,
// 		&followRequest.ReceiverID,
// 		&followRequest.CreatedAt,
// 	)
// 	if err != nil {
// 		if err == sql.ErrNoRows {
// 			return nil, nil
// 		}
// 		return nil, err
// 	}
// 	return &followRequest, nil
// }

func (r *UserRepository) IsFollowing(followerId, followingId int) (bool, error) {
	row := r.db.QueryRow(`
		SELECT COUNT(*) 
		FROM follows 
		WHERE follower_id = ? AND following_id = ?`, followerId, followingId)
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

func (r *UserRepository) GetFollowers(userId int) ([]*User, error) {
	// Implement the logic to retrieve a user's followers from the database.
	// Use r.db to execute the SQL query.
	rows, err := r.db.Query(`
		SELECT u.id, u.email, u.first_name, u.last_name, u.date_of_birth, u.avatar_url, u.nickname, u.gender, u.about_me, u.is_public, u.created_at
		FROM users u
		INNER JOIN follows f ON u.id = f.follower_id
		WHERE f.following_id = ?`, userId)
	if err != nil {
		return nil, err
	}

	defer rows.Close()

	var followers []*User
	for rows.Next() {
		var user User
		err := rows.Scan(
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
			return nil, err
		}
		followers = append(followers, &user)
	}
	return followers, nil
}

func (r *UserRepository) GetFollowing(userId int) ([]*User, error) {
	// Implement the logic to retrieve a user's following from the database.
	// Use r.db to execute the SQL query.
	rows, err := r.db.Query(`
		SELECT u.id, u.email, u.first_name, u.last_name, u.date_of_birth, u.avatar_url, u.nickname, u.gender, u.about_me, u.is_public, u.created_at
		FROM users u
		INNER JOIN follows f ON u.id = f.following_id
		WHERE f.follower_id = ?`, userId)
	if err != nil {
		return nil, err
	}

	defer rows.Close()

	var following []*User
	for rows.Next() {
		var user User
		err := rows.Scan(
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
			return nil, err
		}
		following = append(following, &user)
	}
	return following, nil
}
