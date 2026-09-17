package middleware

import (
	"context"
	"errors"
	"io"
	"net/http"

	"social/pkg/httputil"
	"social/pkg/utils"
)

const (
	MaxUploadSize = 5 << 20 // 5MB
)

func UploadsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		err := r.ParseMultipartForm(MaxUploadSize)

		// check
		if errors.Is(err, http.ErrNotMultipart) {
			next.ServeHTTP(w, r)
			return
		}

		if err != nil {
			httputil.Error(
				w,
				http.StatusBadRequest,
				"Invalid multipart form",
			)
			return
		}

		file, header, err := r.FormFile("myImage")

		// Empty file allowed
		if errors.Is(err, http.ErrMissingFile) {
			next.ServeHTTP(w, r)
			return
		}

		if err != nil {
			httputil.Error(
				w,
				http.StatusBadRequest,
				"Invalid file upload",
			)
			return
		}
		defer file.Close()

		if header.Size > MaxUploadSize {
			httputil.Error(
				w,
				http.StatusRequestEntityTooLarge,
				"File size too large.",
			)
			return
		}

		buffer := make([]byte, 512)

		n, err := file.Read(buffer)
		if err != nil && err != io.EOF {
			httputil.Error(
				w,
				http.StatusInternalServerError,
				"Could not read file",
			)
			return
		}

		contentType := http.DetectContentType(buffer[:n])
		allowedTypes := map[string]bool{
			"image/jpeg": true,
			"image/png":  true,
			"image/gif":  true,
		}
		if !allowedTypes[contentType] {
			httputil.Error(
				w,
				http.StatusUnsupportedMediaType,
				"Invalid file type. Only JPEG, PNG, and GIF are allowed.",
			)
			return
		}

		// Reset file cursor
		if _, err := file.Seek(0, io.SeekStart); err != nil {
			httputil.Error(
				w,
				http.StatusInternalServerError,
				"Could not reset file cursor",
			)
			return
		}
		ctx := context.WithValue(
			r.Context(),
			utils.UploadContextKey,
			contentType,
		)

		next.ServeHTTP(w, r.WithContext(ctx))
	})
}
