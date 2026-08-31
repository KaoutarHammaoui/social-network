// Package users handles profiles and follows.
// Layout: Handler → Service → Repository (see internal/groups for reference).
package users

import (
	"database/sql"
	"net/http"
)

// RegisterRoutes mounts the users routes.
// TODO(users): wire repository → service → handler like internal/groups/router.go.
func RegisterRoutes(mux *http.ServeMux, db *sql.DB) {
	_ = mux
	_ = db
}
