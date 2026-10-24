package server

import (
	"database/sql"
	"net/http"
	"strings"

	"social/internal/chat"
	"social/internal/comments"
	"social/internal/groups"
	mid "social/internal/middleware"
	"social/internal/notifications"
	"social/internal/posts"
	"social/internal/users"
	"social/pkg/httputil"
)

func NewServer(db *sql.DB) http.Handler {
	mux := http.NewServeMux()
	// mux.Handle("GET /uploads/", http.StripPrefix("/uploads/", http.FileServer(http.Dir("uploads"))))

	files := http.StripPrefix("/uploads/", http.FileServer(http.Dir("uploads")))
	mux.Handle("GET /uploads/", http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Refuse directory requests so the file server never lists folder contents.
		if strings.HasSuffix(r.URL.Path, "/") {
			http.NotFound(w, r)
			return
		}
		files.ServeHTTP(w, r)
	}))

	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, r *http.Request) {
		if err := db.PingContext(r.Context()); err != nil {
			httputil.Error(w, http.StatusServiceUnavailable, "database unreachable")
			return
		}
		httputil.JSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})

	authSvc := users.NewService(users.NewUserRepository(db))
	chatHub := chat.NewCon()
	authSvc.SetSessionConnectionCloser(chatHub)
	notificationSvc := notifications.NewService(notifications.NewRepository(db))
	auth := func(next http.Handler) http.Handler {
		return mid.AuthMiddleware(authSvc, next)
	}

	groupSvc := groups.RegisterRoutes(mux, db, auth)
	groupSvc.SetNotificationCreator(notificationSvc)
	// auth.RegisterRoutes(mux, db)
	users.RegisterRoutesWithSessionConnectionCloser(mux, db, chatHub, notificationSvc)
	notificationSvc.SetRealtimePublisher(chatHub)
	chat.RegisterRoutes(mux, db, authSvc, groupSvc, chatHub)
	notifications.RegisterRoutes(mux, db, authSvc, notificationSvc)

	posts.RegisterRoutes(mux, db, auth)
	comments.RegisterRoutes(mux, db, auth)

	return mid.CORSMiddleware(mux)
}
