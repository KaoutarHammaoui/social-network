package server

import (
	"database/sql"
	"net/http"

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

	mux.Handle("GET /uploads/", http.StripPrefix("/uploads/", http.FileServer(http.Dir("uploads"))))

	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, r *http.Request) {
		if err := db.PingContext(r.Context()); err != nil {
			httputil.Error(w, http.StatusServiceUnavailable, "database unreachable")
			return
		}
		httputil.JSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})

	authSvc := users.NewService(users.NewUserRepository(db))
<<<<<<< HEAD
=======
	chatHub := chat.NewCon()
	authSvc.SetSessionConnectionCloser(chatHub)
	notificationSvc := notifications.NewService(notifications.NewRepository(db))
>>>>>>> ffd2e42 (red btn in group chat+ modified the user service 2 track the session 2 close the ws according 2 that event)
	auth := func(next http.Handler) http.Handler {
		return mid.AuthMiddleware(authSvc, next)
	}


	groupSvc := groups.RegisterRoutes(mux, db, auth)
	// auth.RegisterRoutes(mux, db)
<<<<<<< HEAD
	users.RegisterRoutes(mux, db)
	chat.RegisterRoutes(mux, db, authSvc, groupSvc, chat.NewCon())
	notifications.RegisterRoutes(mux, db, authSvc)
=======
	users.RegisterRoutesWithSessionConnectionCloser(mux, db, chatHub, notificationSvc)
	notificationSvc.SetRealtimePublisher(chatHub)
	chat.RegisterRoutes(mux, db, authSvc, groupSvc, chatHub)
	notifications.RegisterRoutes(mux, db, authSvc, notificationSvc)
>>>>>>> ffd2e42 (red btn in group chat+ modified the user service 2 track the session 2 close the ws according 2 that event)

	posts.RegisterRoutes(mux, db, auth)
	comments.RegisterRoutes(mux, db, auth)
	
	return mid.CORSMiddleware(mux)
}
