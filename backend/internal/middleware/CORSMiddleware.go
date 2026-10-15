package middleware

import (
	"net/http"

	"social/pkg/utils"
)


func CORSMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		allowedOrigin := map[string]bool{
			"http://localhost:3000": true,
			"http://127.0.0.1:3000": true,
		}
		if localIP, err := utils.GetLocalIP(); err == nil && localIP != "" {
			allowedOrigin["http://"+localIP+":3000"] = true
		}

		origin := r.Header.Get("Origin")

		if allowedOrigin[origin] {
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Access-Control-Allow-Credentials", "true")
		}
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS,PATCH")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

		// Handle browser preflight (OPTIONS) requests
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}

		next.ServeHTTP(w, r)
	})
}
