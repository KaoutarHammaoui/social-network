// Package notifications handles real-time notifications.
// Layout: Handler → Service → Repository (see internal/groups for reference).
package notifications

import (
	"database/sql"
	"net/http"
)

// RegisterRoutes mounts the notifications routes.
// TODO(notifications): wire your layers like internal/groups/router.go.
func RegisterRoutes(mux *http.ServeMux, db *sql.DB) {
	_ = mux
	_ = db
}
