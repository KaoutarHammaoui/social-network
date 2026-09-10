package middleware

import (
	"context"
	"net/http"

	"social/pkg/httputil"
	"social/pkg/utils"
)

type SessionValidator interface {
	ValidateSession(
		context.Context,
		string,
	) (int, error)
}

func AuthMiddleware(service SessionValidator, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Check Session
		sessionCookie, err := r.Cookie("session_id")
		if err != nil || sessionCookie.Value == "" {
			httputil.JSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
			return
		}

		ctx := r.Context()

		// TODO: Session validation logic
		userId, err := service.ValidateSession(ctx, sessionCookie.Value)
		if err != nil {
			httputil.JSON(w, http.StatusUnauthorized, map[string]string{"error": "Invalid session"})
			return
		}

		// Added context to the request
		ctx = context.WithValue(ctx, utils.UserIdContextKey, userId)
		r = r.WithContext(ctx)

		next.ServeHTTP(w, r)
	})
}
