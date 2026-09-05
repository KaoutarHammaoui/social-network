package groups

import (
	"regexp"

	"github.com/gofrs/uuid"
)

var (
	titleRegex = regexp.MustCompile(`^[a-zA-Z0-9 ]{1,64}$`)
	descRegex  = regexp.MustCompile(`^[a-zA-A0-9\s.,!?\-_@&():;"'+=]{1,200}$`)
)

func IsValidTitle(title string) bool {
	return titleRegex.MatchString(title)
}

func IsValidDesc(desc string) bool {
	return descRegex.MatchString(desc)
}

func GenerateId() (string, error) {
	id, err := uuid.NewV4()
	if err != nil {
		return "", err
	}
	return id.String(), nil
}
