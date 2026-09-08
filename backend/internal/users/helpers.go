package users

import (
	"regexp"
	"strings"
	"time"
	"unicode"

	"github.com/gofrs/uuid"
	"golang.org/x/crypto/bcrypt"
)

var (
	emailRegex      = regexp.MustCompile(`^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`)
	consecutiveDots = regexp.MustCompile(`\.{2,}`)
	nameRegex       = regexp.MustCompile(`^[a-zA-Z]{3,20}$`)
	nicknameRegex   = regexp.MustCompile(`^[!-?A-~]{3,15}$`)
	passwordRegex   = regexp.MustCompile(`^[!-~ ]{8,64}$`)
)

func GenerateRandomId() (string, error) {
	id, err := uuid.NewV4()
	if err != nil {
		return "", err
	}
	return id.String(), nil
}

func GenerateFileName(extension string) (string, error) {
	id, err := GenerateRandomId()
	if err != nil {
		return "", err
	}
	return id + extension, nil
}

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

func IsValidGender(gender string) bool {
	switch gender {
	case "male", "female", "":
		return true
	default:
		return false
	}
}

func IsValidAge(dob time.Time) bool {
	if dob.After(time.Now())  {
		return false
	}
	age := time.Since(dob).Hours() / 24 / 365
	return age >= 13 && age <= 150
}
