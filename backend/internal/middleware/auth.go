package middleware

import (
	"context"
	"net/http"

	"social/internal/users"
	"social/pkg/httputil"
)

func AuthMiddleware(service *users.Service, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Check Session
		sessionCookie, err := r.Cookie("session_id")
		if err != nil || sessionCookie.Value == "" {
			httputil.JSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
			return
		}

		ctx := r.Context()

		// TODO: Session validation logic
		session, err := service.ValidateSession(ctx, sessionCookie.Value)
		if err != nil {
			httputil.JSON(w, http.StatusUnauthorized, map[string]string{"error": "Invalid session"})
			return
		}

		// Added context to the request
		ctx = context.WithValue(ctx, users.SessionContextKey, session)
		r = r.WithContext(ctx)

		next.ServeHTTP(w, r)
	})
}
