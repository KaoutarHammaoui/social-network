package notifications

import (
	"errors"
	"net/http"
)

func ErrorNormalizer(err error) (httpStatus int, errMsg string) {
	switch {
	case errors.Is(err, CantModifyErr):
		httpStatus = http.StatusForbidden
	case errors.Is(err, ErrNotificationNotFound):
		httpStatus = http.StatusNotFound
	case errors.Is(err, ErrInvalidNotificationType), errors.Is(err, ErrInvalidNotification), errors.Is(err, ErrInvalidPagination):
		httpStatus = http.StatusBadRequest
	default:
		httpStatus = http.StatusInternalServerError
	}
	if err == nil {
		return http.StatusOK, ""
	}
	errMsg = err.Error()
	return httpStatus, errMsg
}