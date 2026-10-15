package middleware

import (
	"net"
	"net/http"
	"net/url"
	"strings"
)

func CORSMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")
		allowed := isAllowedOrigin(origin, r.Host)
		w.Header().Add("Vary", "Origin")

		if allowed {
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Access-Control-Allow-Credentials", "true")
		}

		if r.Method == http.MethodOptions {
			if !allowed {
				http.Error(w, "origin not allowed", http.StatusForbidden)
				return
			}

			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
			w.WriteHeader(http.StatusNoContent)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func isAllowedOrigin(origin, requestHost string) bool {
	parsedOrigin, err := url.Parse(origin)
	if err != nil || parsedOrigin.User != nil || parsedOrigin.Hostname() == "" {
		return false
	}
	if parsedOrigin.Scheme != "http" && parsedOrigin.Scheme != "https" {
		return false
	}
	if parsedOrigin.Port() != "3000" || parsedOrigin.Path != "" || parsedOrigin.RawQuery != "" || parsedOrigin.Fragment != "" {
		return false
	}

	backendHost, _, err := net.SplitHostPort(requestHost)
	if err != nil {
		backendHost = strings.Trim(requestHost, "[]")
	}

	return strings.EqualFold(strings.TrimSuffix(parsedOrigin.Hostname(), "."), strings.TrimSuffix(backendHost, "."))
}
