// Package auth handles registration, login and sessions.
// Layout: Handler → Service → Repository (see internal/groups for reference).
package auth

import (
	"database/sql"
	"net/http"
)

// RegisterRoutes mounts the auth routes.
// TODO(auth): wire repository → service → handler like internal/groups/router.go.
func RegisterRoutes(mux *http.ServeMux, db *sql.DB) {
	_ = mux
	_ = db
}
