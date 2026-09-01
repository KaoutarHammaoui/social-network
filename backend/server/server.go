package server

import (
	"database/sql"
	"net/http"

	"social/internal/auth"
	"social/internal/chat"
	"social/internal/groups"
	"social/internal/notifications"
	"social/internal/posts"
	"social/internal/users"
	"social/pkg/httputil"
)

func NewServer(db *sql.DB) *http.ServeMux {
	mux := http.NewServeMux()

	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, r *http.Request) {
		if err := db.PingContext(r.Context()); err != nil {
			httputil.Error(w, http.StatusServiceUnavailable, "database unreachable")
			return
		}
		httputil.JSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})

	groups.RegisterRoutes(mux, db)
	auth.RegisterRoutes(mux, db)
	users.RegisterRoutes(mux, db)
	posts.RegisterRoutes(mux, db)
	chat.RegisterRoutes(mux, db)
	notifications.RegisterRoutes(mux, db)

	return mux
}
