package notifications

import "net/http"

func ErrorNormalizer(err error) (httpStatus int, errMsg string) {
	switch err {
	case CantModifyErr:
		httpStatus = http.StatusForbidden
	default:
		httpStatus = http.StatusInternalServerError
	}
	errMsg = err.Error()
	return httpStatus, errMsg
}