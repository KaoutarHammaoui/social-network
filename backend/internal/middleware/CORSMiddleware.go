package middleware

import (
	"log"
	"net/http"

	"social/pkg/utils"
)


func CORSMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		localIP, err := utils.GetLocalIP()
		if err != nil {
			log.Fatalf("failed to get local IP: %v", err)
		}
		allowedOrigin := map[string]bool{
			"http://localhost:3000":           true,
			"http://" + localIP + ":3000": true,
		}

		origin := r.Header.Get("Origin")

		if allowedOrigin[origin] {
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Access-Control-Allow-Credentials", "true")
		}
		// Allow requests from your Next.js frontend origin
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
