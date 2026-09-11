package users

import (
	"context"
	"errors"
	"log"
	"strconv"
	"time"

	"social/pkg/storage"
	"social/pkg/utils"
)

type Service struct {
	repo *UserRepository
}

var (
	ErrInvalidSession = errors.New("invalid session")
	ErrUnauthorized   = errors.New("unauthorized: user id missing")
	ErrNotFound       = errors.New("user not found")
	ErrMissingUpload  = errors.New("internal error: missing upload context")
	ErrDB             = errors.New("internal error: database error")
	ErrForbidden      = errors.New("not allowed to follow/unfollow yourself")
)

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
	if reg.AboutMe != "" && !IsValidAboutMe(reg.AboutMe) {
		errors["about_me"] = "about me is larger than " + strconv.Itoa(MaxAboutMeLength)
	}

	dob, err := time.Parse("2006-01-02", reg.DateOfBirth)
	if err != nil {
		errors["date_of_birth"] = "invalid date of birth format"
	} else if !IsValidAge(dob) {
		errors["date_of_birth"] = "invalid date of birth "
	}

	// Format errors
	if len(errors) > 0 {
		log.Println("Format In service", errors)
		log.Println("err: ", err)
		return errors, nil
	}

	// DB conflict
	exist, err := s.repo.EmailExists(ctx, reg.Email)
	if err != nil {
		log.Println("err DB 1: ", err)
		return nil, err
	}
	if exist {
		errors["email"] = "email already exists"
	}

	if reg.Nickname != "" {
		exist, err := s.repo.NicknameExists(ctx, reg.Nickname)
		if err != nil {
			log.Println("err: ", err)
			return nil, err
		}
		if exist {
			errors["nickname"] = "nickname already exist"
		}
	}

	// DB errors
	if len(errors) > 0 {
		log.Println("DB In service", errors)

		log.Println("err: ", err)
		return errors, nil
	}

	// Password Hash
	passwordHash, err := HashPassword(reg.Password)
	if err != nil {
		log.Println("err: ", err)
		return nil, err
	}
	avatarUrl := ""
	// Save Avatar
	if reg.Avatar != nil {
		avatarType, ok := ctx.Value(utils.UploadContextKey).(string)
		if !ok {
			return nil, ErrMissingUpload
		}
		avatarUrl, err = storage.SaveImage(reg.Avatar, reg.AvatarHeader, avatarType, "profile")
		if err != nil {
			log.Println("err avatar not saved: ", err)
			return nil, err
		}
	}

	// Create User
	err = s.repo.CreateUser(ctx, &User{
		Email:        reg.Email,
		PasswordHash: passwordHash,

		FirstName:   reg.FirstName,
		LastName:    reg.LastName,
		DateOfBirth: dob,

		AvatarURL: avatarUrl,
		Nickname:  reg.Nickname,
		Gender:    reg.Gender,
		AboutMe:   reg.AboutMe,
		IsPublic:  reg.IsPublic,
	})
	if err != nil {
		storage.DeleteImage(avatarUrl)
		log.Println("err DB: ", err)
		return nil, err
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

func (s *Service) Logout(ctx context.Context, userId int) error {
	err := s.repo.DeleteSession(ctx, userId)
	if err != nil {
		return err
	}
	return nil
}

func (s *Service) GetUserProfile(ctx context.Context, profileId int) (*ProfileResponse, error) {
	// Implement the logic to retrieve a user's profile.
	// Use s.repo to interact with the database.

	// get userID from context
	userId, ok := ctx.Value(utils.UserIdContextKey).(int)
	if !ok {
		return nil, ErrUnauthorized
	}

	// get profile from db
	userProfile, err := s.repo.GetUserById(ctx, profileId)
	if err != nil {
		return nil, ErrDB
	}
	if userProfile == nil {
		return nil, ErrNotFound
	}

	// Relations
	viewerFollowProfile, err := s.repo.IsFollowing(ctx, userId, profileId)
	if err != nil {
		return nil, ErrDB
	}

	profileFollowViewer, err := s.repo.IsFollowing(ctx, profileId, userId)
	if err != nil {
		return nil, ErrDB
	}

	sentRequest, err := s.repo.GetFollowRequest(ctx, userId, profileId)
	if err != nil {
		return nil, ErrDB
	}

	receivedRequest, err := s.repo.GetFollowRequest(ctx, profileId, userId)
	if err != nil {
		return nil, ErrDB
	}

	relationship := Relationship{
		Following:             viewerFollowProfile,
		Followed:              profileFollowViewer,
		FollowRequestSent:     sentRequest != nil,
		FollowRequestReceived: receivedRequest != nil,
	}

	// check if it's my profile
	isOwner := userId == profileId
	canViewFullProfile := userProfile.IsPublic || isOwner || viewerFollowProfile

	// Basic Profile
	profile := &ProfileResponse{
		ID:        userProfile.ID,
		FirstName: userProfile.FirstName,
		LastName:  userProfile.LastName,
		AvatarURL: userProfile.AvatarURL,
		Nickname:  userProfile.Nickname,
		IsPublic:  userProfile.IsPublic,
		Relation:  relationship,
	}

	if !canViewFullProfile {
		return profile, nil
	}

	profile.DateOfBirth = userProfile.DateOfBirth
	profile.AboutMe = userProfile.AboutMe
	profile.Gender = userProfile.Gender
	profile.Email = userProfile.Email

	//===== Following + followers
	followers, err := s.repo.GetFollowers(ctx, profileId)
	if err != nil {
		return nil, err
	}

	followings, err := s.repo.GetFollowing(ctx, profileId)
	if err != nil {
		return nil, err
	}

	profile.Followers = followers
	profile.Followings = followings

	return profile, nil
}

func (s *Service) UpdateUserProfile(ctx context.Context, userId int, updatedUser *User) error {
	return nil
}

func (s *Service) FollowUser(ctx context.Context, followingId int) error {
	userId, ok := ctx.Value(utils.UserIdContextKey).(int)
	if !ok {
		return ErrUnauthorized
	}

	// check following is not User
	if userId == followingId {
		return ErrForbidden
	}

	// check following exist
	following,err:=s.repo.GetUserById(ctx,followingId)
	if err != nil {
		return  ErrDB
	}
	if following==nil {
		return ErrNotFound
	}

	//Check user does not follow Profile
	follows,err:= s.repo.IsFollowing(ctx,userId,followingId)
	if err!=nil {
		return ErrDB
	}

	if follows {
		return errors.New("already following user")
	}

	// check no pending request
	previousRequest,err := s.repo.GetFollowRequest(ctx,userId,followingId)
	if err!=nil {
		return ErrDB
	}
	if previousRequest!=nil {
		return errors.New("request already sent")
	}


	// if public add directly
	if following.IsPublic {
		
		if err=s.repo.CreateFollow(ctx,userId,followingId); err!=nil {
			return ErrDB
		}

	}else {

		if err=s.repo.CreateFollowRequest(ctx,userId,followingId); err!=nil {
			return ErrDB
		}
	}
	return nil
}

func (s *Service) UnfollowUser(ctx context.Context, followingId int) error {
	// Check if user follows
	userId,ok:=ctx.Value(utils.UserIdContextKey).(int)
	if !ok{
		return ErrUnauthorized
	}

	if userId==followingId {
		return ErrForbidden
	}

	// Delete from follows table
	exist,err:=s.repo.DeleteFollow(ctx, userId, followingId)
	if err != nil {
		return ErrDB
	}
	if !exist {
		return errors.New("user Not followed")
	}

	return nil
}

func (s *Service) AcceptFollowRequest(ctx context.Context, senderId, receiverId int) error {
	// Check sender exist

	// check req exist

	// add to Follows

	// delete from req

	return nil
}

func (s *Service) RejectFollowRequest(ctx context.Context, senderId, receiverId int) error {
	// Check sender exist

	// check req exist

	// delete from req

	return nil
}

func (s *Service) CreateSession(ctx context.Context, userId int) (*Session, error) {
	sessionId, err := utils.GenerateRandomId()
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

// Returns authenticated User Id
func (s *Service) ValidateSession(ctx context.Context, sessionId string) (int, error) {
	if sessionId == "" {
		return 0, ErrInvalidSession
	}

	session, err := s.repo.GetSessionById(ctx, sessionId)
	if err != nil {
		return 0, ErrInvalidSession
	}

	if session == nil {
		return 0, ErrInvalidSession
	}

	if time.Now().After(session.ExpiresAt) {
		// Delete expired session from the database
		err := s.repo.DeleteSession(ctx, session.UserID)
		if err != nil {
			log.Printf("Error deleting expired session: %v", err)
		}
		return 0, ErrInvalidSession
	}

	return session.UserID, nil
}
