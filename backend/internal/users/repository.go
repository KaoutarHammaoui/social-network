package users

import (
	"database/sql"
)

type UserRepository struct {
	db *sql.DB
}

func NewUserRepository(db *sql.DB) *UserRepository {
	return &UserRepository{db: db}
}

func (r *UserRepository) CreateUser(user *User) error {
	_,err := r.db.Exec(`INSERT INTO users (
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
		
		_= err
	// Implement the logic to insert a new user into the database.
	// Use r.db to execute the SQL query.
	return nil
}

func (r *UserRepository) GetUserById(id string) (*User, error) {
	// Implement the logic to retrieve a user by ID from the database.
	// Use r.db to execute the SQL query.
	return nil, nil
}

func (r *UserRepository) GetUserByEmail(email string) (*User, error) {
	// Implement the logic to retrieve a user by email from the database.
	// Use r.db to execute the SQL query.
	return nil, nil
}

func (r *UserRepository) UpdateUserProfile(userId int) error {
	// Implement the logic to update a user's profile in the database.
	return nil
}

// SESSION MANAGEMENT
func (r *UserRepository) CreateSession(userId int) error {
	// Implement the logic to retrieve a user by email from the database.
	// Use r.db to execute the SQL query.
	return nil
}

func (r *UserRepository) GetSession(userId int) (*Session, error) {
	// Implement the logic to retrieve a user by email from the database.
	// Use r.db to execute the SQL query.
	return nil, nil
}

func (r *UserRepository) DeleteSession(userId int) error {
	// Implement the logic to retrieve a user by email from the database.
	// Use r.db to execute the SQL query.
	return nil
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
	return nil, nil
}

func (r *UserRepository) DeleteFollowRequest(senderId, receiverId int) error {
	// Implement the logic to retrieve a user by email from the database.
	// Use r.db to execute the SQL query.
	return nil
}

// FOLLOW MANAGEMENT
func (r *UserRepository) CreateFollow(followerId, followingId int) error {
	// Implement the logic to create a follow relationship in the database.
	// Use r.db to execute the SQL query.
	return nil
}

func (r *UserRepository) DeleteFollow(followerId, followingId int) error {
	// Implement the logic to delete a follow relationship from the database.
	// Use r.db to execute the SQL query.
	return nil
}

func (r *UserRepository) HasFollowRequest(senderId, receiverId int) (*FollowRequest, error) {
	// Implement the logic to retrieve a follow request from the database.
	// Use r.db to execute the SQL query.
	return nil, nil
}

func (r *UserRepository) IsFollowing(followerId, followingId int) (bool, error) {
	// Implement the logic to check if a user is following another user.
	// Use r.db to execute the SQL query.
	return false, nil
}

func (r *UserRepository) GetFollowers(userId int) ([]*User, error) {
	// Implement the logic to retrieve a user's followers from the database.
	// Use r.db to execute the SQL query.
	return nil, nil
}

func (r *UserRepository) GetFollowing(userId int) ([]*User, error) {
	// Implement the logic to retrieve a user's following from the database.
	// Use r.db to execute the SQL query.
	return nil, nil
}
