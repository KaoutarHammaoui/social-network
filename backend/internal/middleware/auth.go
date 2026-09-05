package middleware

import (
	"context"
	"database/sql"
	"net/http"

	"social/pkg/httputil"
)

type contextKey string

const SessionIDKey contextKey = "session_id"

func AuthMiddleware(db *sql.DB, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Check Session
		sessionCookie, err := r.Cookie("session_id")
		if err != nil || sessionCookie.Value == "" {
			httputil.JSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
			return
		}
		// Check if session exists in the database
		// TODO: Session validation logic

		// Added context to the request
		ctx := r.Context()
		ctx = context.WithValue(ctx, SessionIDKey, sessionCookie.Value)
		r = r.WithContext(ctx)

		next.ServeHTTP(w, r.WithContext(ctx))
	})
}
