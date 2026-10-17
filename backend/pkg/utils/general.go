package utils

import (
	"fmt"
	"net"
	"os"
	"path/filepath"
	"strings"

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

	absPath := filepath.Join(cwd, relativePath)

	return filepath.Clean(absPath), nil
}

func GetLocalIP() (string, error) {
	conn, err := net.Dial("udp", "8.8.8.8:80")
	if err != nil {
		return "", fmt.Errorf("failed to get local IP address: %w", err)
	}
	defer conn.Close()


	localAddr := conn.LocalAddr().(*net.UDPAddr)

	return localAddr.IP.String(), nil
}

func CleanText(text string) string{
	text=strings.Map(func(r rune) rune {
		switch r{
			case
				'\u200B',
				'\u200C',
				'\u200D',
				'\uFEFF':
				return -1
		}
		return r
	},text)

	return strings.TrimSpace(text);
}