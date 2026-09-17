package utils

import (
	"fmt"
	"os"
	"path/filepath"

	"github.com/gofrs/uuid"
)

func GenerateRandomId() (string, error) {
	id, err := uuid.NewV4()
	if err != nil {
		return "", err
	}
	return id.String(), nil
}

func GetAbsolutePath(relativePath string) (string, error) {
	cwd, err := os.Getwd()
	if err != nil {
		return "", fmt.Errorf("failed to get current working directory: %w", err)
	}

	absPath := filepath.Join(cwd,relativePath)

	return filepath.Clean(absPath),nil
}
