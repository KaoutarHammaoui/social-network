// Package chat handles direct and group chat over WebSockets.
// Layout: Handler → Service → Repository (see internal/groups for reference).
package chat

import (
	"database/sql"
	"net/http"
)

// RegisterRoutes mounts the chat routes.
// TODO(chat): wire your layers like internal/groups/router.go.
func RegisterRoutes(mux *http.ServeMux, db *sql.DB) {
	_ = mux
	_ = db
}
