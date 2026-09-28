package users

import (
	"net/http"
	"regexp"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"golang.org/x/crypto/bcrypt"
)

const MaxAboutMeLength = 150

var (
	emailRegex      = regexp.MustCompile(`^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`)
	consecutiveDots = regexp.MustCompile(`\.{2,}`)
	nameRegex       = regexp.MustCompile(`^[a-zA-Z]{3,20}$`)
	nicknameRegex   = regexp.MustCompile(`^[!-?A-~]{3,15}$`)
	passwordRegex   = regexp.MustCompile(`^[!-~ ]{8,64}$`)
)

func HashPassword(password string) (string, error) {
	hashedPassword, err := bcrypt.GenerateFromPassword(
		[]byte(password),
		bcrypt.DefaultCost)
	if err != nil {
		return "", err
	}
	return string(hashedPassword), nil
}

func CheckPasswordHash(password, hash string) bool {
	err := bcrypt.CompareHashAndPassword(
		[]byte(hash),
		[]byte(password),
	)

	return err == nil
}

func IsValidEmail(email string) bool {
	if !emailRegex.MatchString(email) {
		return false
	}
	parts := strings.Split(email, "@")
	localPart := parts[0]
	domainPart := parts[1]

	if strings.HasPrefix(localPart, ".") || strings.HasSuffix(localPart, ".") {
		return false
	}
	if strings.HasPrefix(domainPart, ".") || strings.HasSuffix(domainPart, ".") {
		return false
	}
	if consecutiveDots.MatchString(localPart) || consecutiveDots.MatchString(domainPart) {
		return false
	}
	return true
}

func IsValidName(name string) bool {
	return nameRegex.MatchString(name)
}

func IsValidNickname(nickname string) bool {
	if !nicknameRegex.MatchString(nickname) {
		return false
	}

	for _, r := range nickname {
		if unicode.IsLetter(r) {
			return true
		}
	}
	return false
}

//A valid password must have a lowercase uppercase and a digit
func IsValidPassword(password string) bool {
	if !passwordRegex.MatchString(password) {
		return false
	}

	var hasUpper, hasLower, hasDigit bool

	for _, r := range password {
		switch {
		case unicode.IsUpper(r):
			hasUpper = true
		case unicode.IsLower(r):
			hasLower = true
		case unicode.IsDigit(r):
			hasDigit = true
		}
	}
	return hasUpper && hasLower && hasDigit
}

//Checks whether the gender is female or male
func IsValidGender(gender string) bool {
	switch gender {
	case "male", "female":
		return true
	default:
		return false
	}
}

//IsValidAge Checks whether the age is more than 13 years old
func IsValidAge(dob time.Time) bool {
	if dob.After(time.Now()) {
		return false
	}
	age := time.Since(dob).Hours() / 24 / 365
	return age >= 13 && age <= 150
}

func IsValidAboutMe(aboutMe string) bool {
	return utf8.RuneCountInString(aboutMe) < MaxAboutMeLength
}

// Errors

//ErrorNormalizer takes an error and based on it's name 
//returns an http status and the error message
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
	
		//Bad Request
	case ErrInvalidSearchQuery:
		httpStatus=http.StatusBadRequest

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

	default:
		httpStatus = http.StatusInternalServerError
	}
	
	errMsg=err.Error()

	return httpStatus, errMsg
}

//derefString Extract the value of the pointer to a string
//if the pointer is nil it returns an empty string "".
func derefString(s *string) string {
    if s == nil {
        return ""
    }
    return *s
}