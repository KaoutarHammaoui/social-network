package users

import (
	"context"
	"errors"
	"log"
	"time"
)

type Service struct {
	repo *UserRepository
}

var ErrInvalidSession = errors.New("invalid session")

func NewService(repo *UserRepository) *Service {
	return &Service{repo: repo}
}

func (s *Service) RegisterUser(ctx context.Context, reg *RegisterRequest) (ValidationErrors, error) {
	errors := make(ValidationErrors)

	if !IsValidEmail(reg.Email) {
		errors["email"] = "invalid email format"
	}
	if !IsValidName(reg.FirstName) {
		errors["first_name"] = "invalid first name format"
	}
	if !IsValidName(reg.LastName) {
		errors["last_name"] = "invalid last name format"
	}
	if !IsValidPassword(reg.Password) {
		errors["password"] = "password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, and one digit"
	}
	if reg.Gender != "" && !IsValidGender(reg.Gender) {
		errors["gender"] = "invalid gender format"
	}
	if reg.Nickname != "" && !IsValidNickname(reg.Nickname) {
		errors["nickname"] = "invalid nickname format"
	}

	dob, err := time.Parse("2006-01-02", reg.DateOfBirth)
	if err != nil {
		errors["date_of_birth"] = "invalid date of birth format"
	} else if !IsValidAge(dob) {
		errors["date_of_birth"] = "invalid date of birth format"
	}

	exist, err := s.repo.EmailExists(ctx, reg.Email)
	if err != nil {
		return nil, err
	}
	if exist {
		errors["email"] = "email already exists"
	}

	if len(errors) > 0 {
		return errors, nil
	}

	return nil, nil
}

func (s *Service) Login(ctx context.Context, identifier, password string) (*Session, error) {
	user, err := s.repo.GetUserByIdentifier(ctx, identifier)
	if err != nil {
		return nil, err
	}

	if !CheckPasswordHash(password, user.PasswordHash) {
		return nil, errors.New("invalid identifier or password")
	}

	session, err := s.CreateSession(ctx, user.ID)
	if err != nil {
		return nil, err
	}
	return session, nil
}

func (s *Service) Logout(ctx context.Context, sessionId string) error {
	err := s.repo.DeleteSession(ctx, sessionId)
	if err != nil {
		return err
	}
	return nil
}

func (s *Service) GetUserProfile(userId int) (*User, error) {
	// Implement the logic to retrieve a user's profile.
	// Use s.repo to interact with the database.
	return nil, nil
}

func (s *Service) UpdateUserProfile(userId int, updatedUser *User) error {
	// Implement the logic to update a user's profile.
	// Use s.repo to interact with the database.
	return nil
}

func (s *Service) FollowUser(followerId, followingId int) error {
	// Implement the logic to create a follow relationship.
	// Use s.repo to interact with the database.
	return nil
}

func (s *Service) UnfollowUser(followerId, followingId int) error {
	// Implement the logic to delete a follow relationship.
	// Use s.repo to interact with the database.
	return nil
}

func (s *Service) AcceptFollowRequest(senderId, receiverId int) error {
	// Implement the logic to accept a follow request.
	// Use s.repo to interact with the database.
	return nil
}

func (s *Service) RejectFollowRequest(senderId, receiverId int) error {
	// Implement the logic to reject a follow request.
	// Use s.repo to interact with the database.
	return nil
}

func (s *Service) CreateSession(ctx context.Context, userId int) (*Session, error) {
	sessionId, err := GenerateRandomId()
	if err != nil {
		return nil, err
	}

	session := &Session{
		ID:        sessionId,
		UserID:    userId,
		ExpiresAt: time.Now().Add(7 * 24 * time.Hour), // Session expires in 7 days
	}

	err = s.repo.CreateSession(ctx, session)
	if err != nil {
		return nil, err
	}

	return session, nil
}

func (s *Service) ValidateSession(ctx context.Context, sessionId string) (*Session, error) {
	if sessionId == "" {
		return nil, ErrInvalidSession
	}

	session, err := s.repo.GetSessionById(ctx, sessionId)
	if err != nil {
		return nil, ErrInvalidSession
	}

	if session == nil {
		return nil, ErrInvalidSession
	}

	if time.Now().After(session.ExpiresAt) {
		// Delete expired session from the database
		err := s.repo.DeleteSession(ctx, sessionId)
		if err != nil {
			log.Printf("Error deleting expired session: %v", err)
		}
		return nil, ErrInvalidSession
	}

	return session, nil
}
