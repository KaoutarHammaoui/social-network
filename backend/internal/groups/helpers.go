package groups

import (
	"context"
	"fmt"
	"regexp"
	"strconv"

	"social/pkg/utils"

	"github.com/gofrs/uuid"
)

var (
	titleRegex = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9 _-]{0,63}$`)
	descRegex  = regexp.MustCompile(`^[a-zA-Z0-9\s.,!?\-_@&():;"'+=]{1,200}$`)
	PageSize   = 10
)

// userIDFromContext reads the authenticated user id set by AuthMiddleware.
func userIDFromContext(ctx context.Context) int64 {
	if id, ok := ctx.Value(utils.UserIdContextKey).(int); ok {
		return int64(id)
	}
	return 0
}

func parsePagination(page string) (limit, offset int, err error) {
	pageID := 1
	if page != "" {
		pageID, err = strconv.Atoi(page)
		if err != nil {
			return 0, 0, fmt.Errorf("%w: page number invalid", ErrInvalidInput)
		}
		if pageID < 1 {
			pageID = 1
		}
	}
	return PageSize + 1, (pageID - 1) * PageSize, nil
}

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
