package groups

import (
	"database/sql"
	"net/http"
)

// RegisterRoutes is the single entry point the central router (backend/server.go)
// calls. It wires the feature's layers: repository → service → handler,
// then mounts the HTTP routes.
func RegisterRoutes(mux *http.ServeMux, db *sql.DB) {
	repo := NewRepository(db)
	svc := NewService(repo)
	h := NewHandler(svc)

	mux.HandleFunc("POST /api/groups", h.CreateGroup)
	mux.HandleFunc("GET /api/groups", h.ListGroups)
	mux.HandleFunc("GET /api/groups/{id}", h.GetGroupDetails)
}
