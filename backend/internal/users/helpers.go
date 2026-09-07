package users

import (
	"github.com/gofrs/uuid"
	"golang.org/x/crypto/bcrypt"
)

func GenerateSessionId() (string, error) {
	id, err := uuid.NewV4()
	if err != nil {
		return "", err
	}
	return id.String(), nil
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

