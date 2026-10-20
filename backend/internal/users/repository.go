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

const (
    SearchGeneral = iota
    SearchFollowers
    SearchFollowings
)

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
			password_hash,
			first_name, 
			last_name, 
			date_of_birth, 
			COALESCE("avatar_path",'') AS avatar_path, 
			nickname, 
			gender, 
			COALESCE("about_me", '') AS about_me, 
			is_public, 
			created_at 
		FROM users 
		WHERE id = ?`, id)
	var user User
	err := row.Scan(
		&user.ID,
		&user.Email,
		&user.PasswordHash,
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

func (r *UserRepository) GetBasicUserById(ctx context.Context, id int) (UserBasic, error) {
	row := r.db.QueryRowContext(ctx, `
		SELECT 
			id, 
			first_name, 
			last_name, 
			COALESCE("avatar_path",'') AS avatar_path, 
			COALESCE("nickname", '') AS nickname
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
			return UserBasic{}, nil
		}
		return UserBasic{}, err
	}

	return user, nil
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

// Query to update user profile (all fields except ID and CreatedAt)
func (r *UserRepository) UpdateUserProfile(ctx context.Context, userId int, user *User) error {
	const query = `
		UPDATE users
		SET
			email = ?,
			first_name = ?,
			last_name = ?,
			password_hash = ?,
			date_of_birth = ?,
			gender = ?,
			nickname = NULLIF(?,''),
			about_me = ?,
			is_public = ?,
			avatar_path = ?
		WHERE id = ?
	`
	_, err := r.db.ExecContext(ctx, query,
		user.Email,
		user.FirstName,
		user.LastName,
		user.PasswordHash,
		user.DateOfBirth,
		user.Gender,
		user.Nickname,
		user.AboutMe,
		user.IsPublic,
		user.AvatarURL,
		userId,
	)
	if err != nil {
		return fmt.Errorf("failed to update user profile: %w", err)
	}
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

func (r *UserRepository) UserHasSession(ctx context.Context, userId int) (bool, error) {
	row := r.db.QueryRowContext(ctx, `
		SELECT EXISTS(
			SELECT id, user_id, expires_at 
			FROM sessions 
			WHERE user_id = ?)`, userId)

	var exists bool

	err := row.Scan(&exists)
	if err != nil {
		if err == sql.ErrNoRows {
			return false, nil
		}
		return false, err
	}

	return exists, nil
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
	_, err := r.CreateFollowRequestWithID(ctx, senderId, receiverId)
	return err
}

func (r *UserRepository) CreateFollowRequestWithID(ctx context.Context, senderId, receiverId int) (int64, error) {
	
	result, err := r.db.ExecContext(ctx, `INSERT INTO follow_requests (sender_id,receiver_id)
		VALUES (?, ?)`,
		senderId,
		receiverId,
	)
	if err != nil {
		return 0, err
	}
	return result.LastInsertId()
}

func (r *UserRepository) GetFollowRequest(ctx context.Context, senderId, receiverId int) (*FollowRequest, error) {
	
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

func (r *UserRepository) CancelFollowRequest(ctx context.Context, requestID int, senderID, receiverID int) (bool, error) {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return false, err
	}
	defer tx.Rollback()

	result, err := tx.ExecContext(ctx, `
		DELETE FROM follow_requests
		WHERE id = ? AND sender_id = ? AND receiver_id = ?`,
		requestID, senderID, receiverID,
	)
	if err != nil {
		return false, err
	}
	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return false, err
	}
	if rowsAffected == 0 {
		return false, nil
	}

	if _, err := tx.ExecContext(ctx, `
		DELETE FROM notifications
		WHERE user_id = ? AND type = 'follow_request' AND reference_id = ?`,
		receiverID, requestID,
	); err != nil {
		return false, err
	}

	if err := tx.Commit(); err != nil {
		return false, err
	}
	return true, nil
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
	_, err = tx.ExecContext(ctx, `DELETE FROM follow_requests WHERE sender_id = ? AND receiver_id = ?`, followerId, followingId)
	if err != nil {
		return err
	}

	return tx.Commit()
}

func (r *UserRepository) AcceptAllFollowFromRequest(ctx context.Context, followingId int) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}

	defer tx.Rollback()

	// Insert into follows
	_, err = tx.ExecContext(ctx, `
		INSERT INTO follows 
			(follower_id, following_id) 
		SELECT sender_id, receiver_id
		FROM follow_requests 
		WHERE receiver_id = ?
	`, followingId)
	if err != nil {
		return err
	}

	// Delete from follow Request
	_, err = tx.ExecContext(ctx, `DELETE FROM follow_requests WHERE receiver_id = ?`,followingId)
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

func (r *UserRepository) CancelFollow(ctx context.Context, followerID, followingID int) (bool, error) {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return false, err
	}
	defer tx.Rollback()

	result, err := tx.ExecContext(ctx, `
		DELETE FROM follows
		WHERE follower_id = ? AND following_id = ?`,
		followerID, followingID,
	)
	if err != nil {
		return false, err
	}
	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return false, err
	}
	if rowsAffected == 0 {
		return false, nil
	}

	if _, err := tx.ExecContext(ctx, `
		DELETE FROM notifications
		WHERE user_id = ? AND type = 'new_follower' AND reference_id = ?`,
		followingID, followerID,
	); err != nil {
		return false, err
	}

	if err := tx.Commit(); err != nil {
		return false, err
	}
	return true, nil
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

func (r *UserRepository) IsPublic(ctx context.Context, userId int) (bool, error) {
	row := r.db.QueryRowContext(ctx, `
		SELECT is_public
		FROM users
		WHERE id = ?`, userId)
	var isPublic bool
	err := row.Scan(&isPublic)
	if err != nil {
		return false, err
	}
	return isPublic, nil
}

func (r *UserRepository) GetFollowers(ctx context.Context, userId, offset int) ([]UserBasic, error) {
	// Implement the logic to retrieve a user's followers from the database.
	// Use r.db to execute the SQL query.
	rows, err := r.db.QueryContext(ctx, `
		SELECT u.id, u.first_name, u.last_name, COALESCE(u.avatar_path, '') AS avatar_path, COALESCE(u.nickname, '') AS nickname
		FROM users u
		INNER JOIN follows f ON u.id = f.follower_id
		WHERE f.following_id = ?
		LIMIT ?
		OFFSET ?
		`, userId, LIMIT+1, offset)
	if err != nil {
		return nil, err
	}

	defer rows.Close()

	followers := make([]UserBasic, 0)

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
		followers = append(followers, user)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return followers, nil
}

// Implement the logic to retrieve a user's following from the database.
func (r *UserRepository) GetFollowings(ctx context.Context, userId, offset int) ([]UserBasic, error) {
	rows, err := r.db.QueryContext(ctx, `
		SELECT u.id, u.first_name, u.last_name, COALESCE(u.avatar_path, '') AS avatar_path, COALESCE(u.nickname, '') AS nickname
		FROM users u
		INNER JOIN follows f ON u.id = f.following_id
		WHERE f.follower_id = ?
		LIMIT ?
		OFFSET ?
		`, userId, LIMIT+1, offset)
	if err != nil {
		return nil, err
	}

	defer rows.Close()

	following := make([]UserBasic, 0)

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
			log.Println("Error scanning row in GetFollowings: ", err.Error())
			return nil, err
		}
		following = append(following, user)
	}

	if err := rows.Err(); err != nil {
		log.Println("Error during row iteration in GetFollowings: ", err.Error())
		return nil, err
	}

	return following, nil
}

func (r *UserRepository) GetFollowersCount(ctx context.Context, userId int) (int, error) {
	row := r.db.QueryRowContext(ctx, `
		SELECT COUNT(*) 
		FROM follows 
		WHERE following_id = ?`, userId)
	var count int
	err := row.Scan(&count)
	if err != nil {
		return 0, err
	}
	return count, nil
}

func (r *UserRepository) GetFollowingsCount(ctx context.Context, userId int) (int, error) {
	row := r.db.QueryRowContext(ctx, `
		SELECT COUNT(*) 
		FROM follows 
		WHERE follower_id = ?`, userId)
	var count int
	err := row.Scan(&count)
	if err != nil {
		return 0, err
	}
	return count, nil
}

func (r *UserRepository) SearchUsers(ctx context.Context, searchQuery []string, offset int, searchType int, userId int) ([]UserBasic, error) {
	var(
		selectPart string
		args []any
	)
	if searchType == SearchGeneral {
		selectPart = `
		SELECT 
			id, 
			first_name, 
			last_name, 
			COALESCE("avatar_path",'') AS avatar_path, 
			COALESCE(nickname,'') AS nickname
		FROM users 
		WHERE 
		`
	} else {
		userColomn := ""
		whereColomn := ""
		if searchType == SearchFollowers {
			// followers
			userColomn = "f.follower_id"
			whereColomn = "f.following_id"
		} else {
			// following
			userColomn = "f.following_id"
			whereColomn = "f.follower_id"
		}

		selectPart = `
			SELECT 
				u.id, 
				u.first_name, 
				u.last_name, 
				COALESCE(u.avatar_path, '') AS avatar_path, 
				COALESCE(u.nickname, '') AS nickname
			FROM users u
			INNER JOIN follows f ON u.id = ` + userColomn + `
			WHERE ` + whereColomn + ` = ?
			AND 
		`
		args = append(args, userId)
	}

	condition1 := `
			(nickname LIKE LOWER(?) 
				OR
				LOWER(first_name) LIKE LOWER(?) 
				OR
				LOWER(last_name) LIKE LOWER(?)
			)
	`

	condition2 := `
		(nickname LIKE LOWER(?) 
			OR 
			nickname LIKE LOWER(?)
			OR (
				LOWER(first_name) LIKE LOWER(?) 
				AND 
				LOWER(last_name) LIKE LOWER(?)
				)
			OR (
				LOWER(first_name) LIKE LOWER(?) 
				AND 
				LOWER(last_name) LIKE LOWER(?)
			)
		)
	`

	ordering1 := `
		ORDER BY 
		CASE 
			WHEN nickname=LOWER(?) THEN 1
			WHEN LOWER(first_name)=LOWER(?) THEN 2
			WHEN LOWER(last_name)=LOWER(?) THEN 3
			WHEN nickname LIKE LOWER(?) THEN 4
			WHEN LOWER(first_name) LIKE LOWER(?) THEN 4
			WHEN LOWER(last_name) LIKE LOWER(?) THEN 4
			ELSE 5
		END,
		id ASC
		LIMIT ? OFFSET ?
	`

	ordering2 := `
		ORDER BY 
		CASE 
			WHEN LOWER(first_name)=LOWER(?) AND LOWER(last_name)=LOWER(?) THEN 1
			WHEN LOWER(last_name)=LOWER(?) AND LOWER(first_name)=LOWER(?)  THEN 1

			WHEN LOWER(first_name)=LOWER(?) AND LOWER(last_name) LIKE LOWER(?) THEN 2
			WHEN LOWER(first_name)=LOWER(?) AND LOWER(last_name) LIKE LOWER(?) THEN 2

			WHEN LOWER(last_name)=LOWER(?) AND LOWER(first_name) LIKE LOWER(?)  THEN 2
			WHEN LOWER(last_name)=LOWER(?) AND LOWER(first_name) LIKE LOWER(?)  THEN 2

			WHEN nickname=LOWER(?) THEN 3
			WHEN nickname=LOWER(?) THEN 3

			
			WHEN (
				LOWER(first_name) LIKE LOWER(?) 
				AND 
				LOWER(last_name) LIKE LOWER(?)
				) THEN 4
			WHEN (
				LOWER(first_name) LIKE LOWER(?) 
				AND 
				LOWER(last_name) LIKE LOWER(?)
				) THEN 4

			WHEN LOWER(nickname) LIKE LOWER(?) THEN 5
			WHEN LOWER(nickname) LIKE LOWER(?) THEN 5
			ELSE 6
		END,
		id ASC
		LIMIT ? OFFSET ?
	`
	query := ""
	pattern1 := ""
	pattern2 := ""
	exact1 := ""
	exact2 := ""
	var rows *sql.Rows
	var err error
	switch len(searchQuery) {
	case 1:
		query = selectPart + condition1 + ordering1
		pattern1 = searchQuery[0] + "%"
		exact1 = searchQuery[0]

		args= append(
			args,
			pattern1, // nickname condition
			pattern1, // first_name condition
			pattern1, // last_name condition
			exact1,   // exact nickname order
			exact1,   // exact first_name order
			exact1,   // exact last_name order
			pattern1, // like nickname order
			pattern1, // first_name like
			pattern1, // Like last_name
			LIMIT+1,
			offset,
		)

		rows, err = r.db.QueryContext(
			ctx,
			query,
			args...,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to query users: %w", err)
		}

	case 2:
		query = selectPart + condition2 + ordering2
		pattern1 = searchQuery[0] + "%"
		pattern2 = searchQuery[1] + "%"
		exact1 = searchQuery[0]
		exact2 = searchQuery[1]

		args= append(
			args,
			// nickname
			pattern1, // nickname condition
			pattern2, // nickname condition
			// name combination
			pattern1, // first_name condition
			pattern2, // last_name condition
			pattern2, // first_name condition
			pattern1, // last_name condition

			// ordering by
			// 1
			exact1, // exact first_name order
			exact2, // exact last_name order

			exact1, // exact last_name order
			exact2, // exact first_name order

			// 2
			exact1,   // exact first_name order
			pattern2, // like last_name
			exact2,   // exact first_name order
			pattern1, // like last_name

			exact1,   // exact last_name order
			pattern2, // like first_name
			exact2,   // exact last_name order
			pattern1, // like first_name

			// 3
			exact1, // exact nickname order
			exact2, // exact nickname order

			// 4
			pattern1, // like first_name
			pattern2, // like last_name

			pattern2, // like first_name
			pattern1, // like last_name

			// 5
			pattern1, // like nickname
			pattern2, // like nickname

			LIMIT+1,
			offset,
		)

		rows, err = r.db.QueryContext(
			ctx,
			query,
			args...,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to query users: %w", err)
		}
	}

	defer rows.Close()

	users := make([]UserBasic, 0)

	// 4. Iterate through result rows
	for rows.Next() {
		user := UserBasic{}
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

func (r *UserRepository) SearchUsersGeneral(ctx context.Context, searchQuery []string, offset int, userId int) ([]UserBasic, error) {
	return r.SearchUsers(ctx, searchQuery, offset, SearchGeneral, userId)
}

func (r *UserRepository) SearchFollowers(ctx context.Context, searchQuery []string, offset, userId int) ([]UserBasic, error) {
	return r.SearchUsers(ctx, searchQuery, offset, SearchFollowers, userId)
}

func (r *UserRepository) SearchFollowings(ctx context.Context, searchQuery []string, offset, userId int) ([]UserBasic, error) {
	return r.SearchUsers(ctx, searchQuery, offset, SearchFollowings, userId)
}
