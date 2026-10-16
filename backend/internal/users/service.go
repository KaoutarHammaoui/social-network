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
<<<<<<< HEAD
	repo *UserRepository
}

=======
	repo                    *UserRepository
	notifications           NotificationCreator
	sessionConnectionCloser SessionConnectionCloser
}

type NotificationCreator interface {
	CreateNotification(ctx context.Context, userID int, notificationType string, referenceID int64) error
}

type SessionConnectionCloser interface {
	CloseUserConnections(userID int)
}

const LIMIT = 10

>>>>>>> ffd2e42 (red btn in group chat+ modified the user service 2 track the session 2 close the ws according 2 that event)
var (
	// Authentication
	ErrInvalidSession              = errors.New("invalid or expired session")
	ErrUnauthorized                = errors.New("authentication required")
	ErrInvalidIdentifierOrPassword = errors.New("invalid credentials")

	// Resources & Access Control
	ErrUserNotFound = errors.New("user not found")

	// Follow System Rules
	ErrSelfFollowNotAllowed  = errors.New("cannot follow or unfollow yourself")
	ErrAlreadyFollowing      = errors.New("already following this user")
	ErrUserNotFollowed       = errors.New("user is not followed")
	ErrFollowRequestPending  = errors.New("follow request already sent")
	ErrFollowRequestNotFound = errors.New("follow request not found")

	// Internal Infrastructure
	ErrMissingUploadContext = errors.New("failed to process file upload")
	ErrDatabase             = errors.New("internal database error")
)

func NewService(repo *UserRepository) *Service {
	return &Service{repo: repo}
}

<<<<<<< HEAD
=======
func (s *Service) SetNotificationCreator(creator NotificationCreator) {
	s.notifications = creator
}

func (s *Service) SetSessionConnectionCloser(closer SessionConnectionCloser) {
	s.sessionConnectionCloser = closer
}

func (s *Service) deleteSession(ctx context.Context, userID int) error {
	if err := s.repo.DeleteSession(ctx, userID); err != nil {
		return err
	}
	if s.sessionConnectionCloser != nil {
		s.sessionConnectionCloser.CloseUserConnections(userID)
	}
	return nil
}

>>>>>>> ffd2e42 (red btn in group chat+ modified the user service 2 track the session 2 close the ws according 2 that event)
func (s *Service) RegisterUser(ctx context.Context, reg *RegisterUpdateRequest) (ValidationErrors, error) {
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
		return errors, nil
	}

	// DB conflict
	exist, err := s.repo.EmailExists(ctx, reg.Email)
	if err != nil {
		return nil, ErrDatabase
	}
	if exist {
		errors["email"] = "email already exists"
	}

	if reg.Nickname != "" {
		exist, err := s.repo.NicknameExists(ctx, reg.Nickname)
		if err != nil {
			return nil, ErrDatabase
		}
		if exist {
			errors["nickname"] = "nickname already exist"
		}
	}

	// DB errors
	if len(errors) > 0 {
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
			return nil, ErrMissingUploadContext
		}
		avatarUrl, err = storage.SaveImage(reg.Avatar, reg.AvatarHeader, avatarType, "profile")
		if err != nil {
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
		Nickname:  &reg.Nickname,
		Gender:    reg.Gender,
		AboutMe:   reg.AboutMe,
		IsPublic:  reg.IsPublic,
	})
	if err != nil {
		storage.DeleteImage(avatarUrl)
		return nil, ErrDatabase
	}

	return nil, nil
}

func (s *Service) Login(ctx context.Context, identifier, password string) (*Session, error) {
	user, err := s.repo.GetUserByIdentifier(ctx, identifier)
	if err != nil {
		return nil, ErrDatabase
	}
	if user == nil {
		return nil, ErrUserNotFound
	}

	if !CheckPasswordHash(password, user.PasswordHash) {
		return nil, ErrInvalidIdentifierOrPassword
	}

	session, err := s.CreateSession(ctx, user.ID)
	if err != nil {
		return nil, ErrDatabase
	}
	return session, nil
}

func (s *Service) Logout(ctx context.Context, userId int) error {
	err := s.deleteSession(ctx, userId)
	if err != nil {
		return ErrDatabase
	}
	return nil
}

func (s *Service) GetAuthenticatedUser(ctx context.Context) (*User, error) {
	userId, ok := ctx.Value(utils.UserIdContextKey).(int)
	if !ok {
		return nil, ErrUnauthorized
	}
	user, err := s.repo.GetUserById(ctx, userId)
	if err != nil {
		return nil, ErrDatabase
	}

	return user, nil
}

func (s *Service) IsFollowing(ctx context.Context, followerID, followingID int) (bool, error) {
	isFollowing, err := s.repo.IsFollowing(ctx, followerID, followingID)
	if err != nil {
		return false, ErrDatabase
	}
	return isFollowing, nil
}

func (s *Service) IsPublicProfile(ctx context.Context, userID int) (bool, error) {
	user, err := s.repo.GetUserById(ctx, userID)
	if err != nil {
		return false, ErrDatabase
	}
	if user == nil {
		return false, ErrUserNotFound
	}
	return user.IsPublic, nil
}

func (s *Service) GetUserProfile(ctx context.Context, profileId int) (*ProfileResponse, error) {
	// get userID from context
	userId, ok := ctx.Value(utils.UserIdContextKey).(int)
	if !ok {
		log.Println("Erroooooooooooooooooooooooooor: no userId", ok)
		return nil, ErrUnauthorized
	}

	// get profile from db
	userProfile, err := s.repo.GetUserById(ctx, profileId)
	if err != nil {
		log.Println("Erroooooooooooooooooooooooooor: ", err.Error())
		return nil, ErrDatabase
	}
	if userProfile == nil {
		log.Println("Erroooooooooooooooooooooooooor: No user Profile")
		return nil, ErrUserNotFound
	}

	// Relations
	viewerFollowProfile, err := s.repo.IsFollowing(ctx, userId, profileId)
	if err != nil {
		log.Println("Erroooooooooooooooooooooooooor: ", err.Error())
		return nil, ErrDatabase
	}

	profileFollowViewer, err := s.repo.IsFollowing(ctx, profileId, userId)
	if err != nil {
		log.Println("Erroooooooooooooooooooooooooor: ", err.Error())
		return nil, ErrDatabase
	}

	sentRequest, err := s.repo.GetFollowRequest(ctx, userId, profileId)
	if err != nil {
		log.Println("Erroooooooooooooooooooooooooor: ", err.Error())
		return nil, ErrDatabase
	}

	receivedRequest, err := s.repo.GetFollowRequest(ctx, profileId, userId)
	if err != nil {
		log.Println("Erroooooooooooooooooooooooooor: ", err.Error())
		return nil, ErrDatabase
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

	nickname := derefString(userProfile.Nickname)
	// Basic Profile
	profile := &ProfileResponse{
		ID:        userProfile.ID,
		FirstName: userProfile.FirstName,
		LastName:  userProfile.LastName,
		AvatarURL: userProfile.AvatarURL,
		Nickname:  nickname,
		IsPublic:  userProfile.IsPublic,
		AboutMe:   userProfile.AboutMe,
		Relation:  relationship,
	}

	if !canViewFullProfile {
		log.Println("Erroooooooooooooooooooooooooor: can not ViewFullProfile")
		return profile, nil
	}

	profile.DateOfBirth = userProfile.DateOfBirth
	profile.Gender = userProfile.Gender
	profile.CreatedAt = userProfile.CreatedAt

	//===== Following + followers
	followers, err := s.repo.GetFollowers(ctx, profileId)
	if err != nil {
		log.Println("Erroooooooooooooooooooooooooor: ", err.Error())
		return nil, ErrDatabase
	}

	followings, err := s.repo.GetFollowing(ctx, profileId)
	if err != nil {
		log.Println("Erroooooooooooooooooooooooooor: ", err.Error())
		return nil, ErrDatabase
	}

	profile.Followers = followers
	profile.Followings = followings

	if !isOwner {
		return profile, nil
	}
	// Only owner can see it.
	profile.Email = userProfile.Email

	return profile, nil
}

func (s *Service) UpdateUserProfile(ctx context.Context, user *RegisterUpdateRequest) (ValidationErrors, error) {
	userId, ok := ctx.Value(utils.UserIdContextKey).(int)
	if !ok {
		return nil, ErrUnauthorized
	}

	existingUser, err := s.repo.GetUserById(ctx, userId)
	if err != nil {
		return nil, ErrDatabase
	}

	errors := make(ValidationErrors)

	// Format Validations
	if user.Email != "" && !IsValidEmail(user.Email) {
		errors["email"] = "invalid email format"
	}
	if user.FirstName != "" && !IsValidName(user.FirstName) {
		errors["first_name"] = "invalid first name format"
	}
	if user.LastName != "" && !IsValidName(user.LastName) {
		errors["last_name"] = "invalid last name format"
	}
	if user.Password != "" && !IsValidPassword(user.Password) {
		errors["password"] = "password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, and one digit"
	}
	if user.Nickname != "" && !IsValidNickname(user.Nickname) {
		errors["nickname"] = "invalid nickname format"
	}
	if user.AboutMe != "" && !IsValidAboutMe(user.AboutMe) {
		errors["about_me"] = "about me is larger than " + strconv.Itoa(MaxAboutMeLength)
	}
	if user.Gender != "" && !IsValidGender(user.Gender) {
		errors["gender"] = "invalid gender format"
	}

	var dob time.Time
	if user.DateOfBirth != "" {
		parsedDOB, err := time.Parse("2006-01-02", user.DateOfBirth)
		if err != nil {
			errors["date_of_birth"] = "invalid date of birth format"
		} else if !IsValidAge(parsedDOB) {
			errors["date_of_birth"] = "invalid date of birth"
		} else {
			dob = parsedDOB
		}
	}

	if len(errors) > 0 {
		return errors, nil
	}

	// Check DB for Uniqueness
	if user.Email != "" && user.Email != existingUser.Email {
		exist, err := s.repo.EmailExists(ctx, user.Email)
		if err != nil {
			return nil, ErrDatabase
		}
		if exist {
			errors["email"] = "email already exists"
		}
	}
	nickname := derefString(existingUser.Nickname)
	if user.Nickname != "" && user.Nickname != nickname {
		exist, err := s.repo.NicknameExists(ctx, user.Nickname)
		if err != nil {
			return nil, ErrDatabase
		}
		if exist {
			errors["nickname"] = "nickname already exist"
		}
	}

	if len(errors) > 0 {
		return errors, nil
	}

	// apply changes
	if user.Email != "" {
		existingUser.Email = user.Email
	}
	if user.FirstName != "" {
		existingUser.FirstName = user.FirstName
	}
	if user.LastName != "" {
		existingUser.LastName = user.LastName
	}
	if user.Nickname != "" {
		existingUser.Nickname = &user.Nickname
	}
	if user.Gender != "" {
		existingUser.Gender = user.Gender
	}
	if user.AboutMe != "" {
		existingUser.AboutMe = user.AboutMe
	}
	if !dob.IsZero() {
		existingUser.DateOfBirth = dob
	}

	existingUser.IsPublic = user.IsPublic

	if user.Password != "" {
		passwordHash, err := HashPassword(user.Password)
		if err != nil {
			return nil, err
		}
		existingUser.PasswordHash = passwordHash
	}

	oldAvatar := existingUser.AvatarURL
	if user.Avatar != nil {
		avatarType, ok := ctx.Value(utils.UploadContextKey).(string)
		if !ok {
			return nil, ErrMissingUploadContext
		}
		newAvatarUrl, err := storage.SaveImage(user.Avatar, user.AvatarHeader, avatarType, "profile")
		if err != nil {
			return nil, err
		}
		existingUser.AvatarURL = newAvatarUrl
	}

	err = s.repo.UpdateUserProfile(ctx, userId, existingUser)
	if err != nil {
		if user.Avatar != nil {
			storage.DeleteImage(existingUser.AvatarURL)
		}
		return nil, ErrDatabase
	}

	// Delete Old avatar on successfull update
	if user.Avatar != nil && oldAvatar != "" {
		storage.DeleteImage(oldAvatar)
	}

	return nil, nil
}

func (s *Service) FollowUser(ctx context.Context, followingId int) (string, error) {
	userId, ok := ctx.Value(utils.UserIdContextKey).(int)
	if !ok {
		return "", ErrUnauthorized
	}

	// check following is not User
	if userId == followingId {
		return "", ErrSelfFollowNotAllowed
	}

	// check following exist
	following, err := s.repo.GetUserById(ctx, followingId)
	if err != nil {
		return "", ErrDatabase
	}
	if following == nil {
		return "", ErrUserNotFound
	}

	// Check user does not follow Profile
	follows, err := s.repo.IsFollowing(ctx, userId, followingId)
	if err != nil {
		return "", ErrDatabase
	}

	if follows {
		return "", ErrAlreadyFollowing
	}

	// check no pending request
	previousRequest, err := s.repo.GetFollowRequest(ctx, userId, followingId)
	if err != nil {
		return "", ErrDatabase
	}
	if previousRequest != nil {
		return "", ErrFollowRequestPending
	}

	action := ""
	// if public add directly
	if following.IsPublic {
		action = "following"
		if err = s.repo.CreateFollow(ctx, userId, followingId); err != nil {
			return "", ErrDatabase
		}

	} else {
		action = "requested"
		if err = s.repo.CreateFollowRequest(ctx, userId, followingId); err != nil {
			return "", ErrDatabase
		}
	}
	return action, nil
}

func (s *Service) UnfollowUser(ctx context.Context, followingId int) error {
	// Check if user follows
	userId, ok := ctx.Value(utils.UserIdContextKey).(int)
	if !ok {
		return ErrUnauthorized
	}

	if userId == followingId {
		return ErrSelfFollowNotAllowed
	}

	// Delete from follows table
	exist, err := s.repo.DeleteFollow(ctx, userId, followingId)
	if err != nil {
		return ErrDatabase
	}
	if !exist {
		return ErrUserNotFollowed
	}

	return nil
}

func (s *Service) AcceptFollowRequest(ctx context.Context, senderId int) error {
	userId, ok := ctx.Value(utils.UserIdContextKey).(int)
	if !ok {
		return ErrUnauthorized
	}
	if userId == senderId {
		return ErrSelfFollowNotAllowed
	}

	request, err := s.repo.GetFollowRequest(ctx, senderId, userId)
	if err != nil {
		return ErrDatabase
	}

	if request == nil {
		return ErrFollowRequestNotFound
	}

	alreadyFollow, err := s.repo.IsFollowing(ctx, senderId, userId)
	if err != nil {
		return ErrDatabase
	}
	if alreadyFollow {
		return ErrAlreadyFollowing
	}

	// add to Follows
	err = s.repo.CreateFollow(ctx, senderId, userId)
	if err != nil {
		return ErrDatabase
	}

	return nil
}

func (s *Service) RejectFollowRequest(ctx context.Context, senderId int) error {
	userId, ok := ctx.Value(utils.UserIdContextKey).(int)
	if !ok {
		return ErrUnauthorized
	}
	if userId == senderId {
		return ErrSelfFollowNotAllowed
	}

	request, err := s.repo.GetFollowRequest(ctx, senderId, userId)
	if err != nil {
		return ErrDatabase
	}

	if request == nil {
		return ErrFollowRequestNotFound
	}

	// delete from req
	err = s.repo.DeleteFollowRequest(ctx, senderId, userId)
	if err != nil {
		return ErrDatabase
	}

	return nil
}

func (s *Service) CancelFollowRequest(ctx context.Context, receiverId int) error {
	userId, ok := ctx.Value(utils.UserIdContextKey).(int)
	if !ok {
		return ErrUnauthorized
	}
	if userId == receiverId {
		return ErrSelfFollowNotAllowed
	}

	request, err := s.repo.GetFollowRequest(ctx, userId, receiverId)
	if err != nil {
		return ErrDatabase
	}

	if request == nil {
		return ErrFollowRequestNotFound
	}

	// delete from req
	err = s.repo.DeleteFollowRequest(ctx, userId, receiverId)
	if err != nil {
		return ErrDatabase
	}

	return nil
}

func (s *Service) CreateSession(ctx context.Context, userId int) (*Session, error) {
<<<<<<< HEAD
=======
	userHasSession, err := s.repo.UserHasSession(ctx, userId)
	if err != nil {
		return nil, ErrDatabase
	}
	if userHasSession {
		err := s.deleteSession(ctx, userId)
		if err != nil {
			return nil, ErrDatabase
		}
	}
>>>>>>> ffd2e42 (red btn in group chat+ modified the user service 2 track the session 2 close the ws according 2 that event)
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
		return nil, ErrDatabase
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
		err := s.deleteSession(ctx, session.UserID)
		if err != nil {
			log.Printf("Error deleting expired session: %v", err)
		}
		return 0, ErrInvalidSession
	}

	return session.UserID, nil
}
