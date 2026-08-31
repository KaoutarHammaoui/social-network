// Package posts handles feed posts, comments and likes.
// Layout: Handler → Service → Repository (see internal/groups for reference).
package posts

import (
	"database/sql"
	"net/http"
)

// RegisterRoutes mounts the posts routes.
// TODO(posts): wire repository → service → handler like internal/groups/router.go.
func RegisterRoutes(mux *http.ServeMux, db *sql.DB) {
	_ = mux
	_ = db
}
