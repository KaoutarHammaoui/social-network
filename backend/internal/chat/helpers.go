package chat

import (
	"errors"
	"net/http"

	"social/internal/users"
)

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

func ErrorNormalizer(err error) (httpStatus int, errMsg string) {
	switch err {

	//Unauthorized
	case ErrUnauthorized:
		httpStatus = http.StatusUnauthorized

	case ErrInvalidSession:
		httpStatus = http.StatusUnauthorized

	case ErrInvalidIdentifierOrPassword:
		httpStatus = http.StatusUnauthorized

		//Not Found
	case ErrUserNotFound:
		httpStatus = http.StatusNotFound

	case ErrFollowRequestNotFound:
		httpStatus = http.StatusNotFound

	case ErrUserNotFollowed:
		httpStatus = http.StatusNotFound

		//Conflict
	case ErrAlreadyFollowing:
		httpStatus = http.StatusConflict

	case ErrFollowRequestPending:
		httpStatus = http.StatusConflict

		//Forbidden
	case ErrSelfFollowNotAllowed:
		httpStatus = http.StatusForbidden

		//Internal
	case ErrDatabase:
		httpStatus = http.StatusInternalServerError

	case ErrMissingUploadContext:
		httpStatus = http.StatusInternalServerError
	case ErrNotGroupMember:
		httpStatus = http.StatusForbidden
	case ErrCantMsg:
		httpStatus = http.StatusForbidden
	case Err401:
		httpStatus = http.StatusUnauthorized
	case users.ErrUserNotFound:
		httpStatus = http.StatusNotFound
	default:
		httpStatus = http.StatusInternalServerError

	}

	errMsg = err.Error()

	return httpStatus, errMsg

}
