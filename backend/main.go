package main

import (
	"log"
	"net/http"
	"os"
	"time"

	"social/backend/pkg/db/migrations"
	"social/backend/pkg/db/sqlite"
)

func main() {
	dbPath := envOr("DB_PATH", "social.db")
	addr := ":" + envOr("PORT", "8080")

	db, err := sqlite.Connect(dbPath)
	if err != nil {
		log.Fatalf("db: %v", err)
	}
	defer db.Close()

	if err := migrations.Run(db); err != nil {
		log.Fatalf("migrations: %v", err)
	}

	srv := &http.Server{
		Handler:           NewServer(db),
		Addr:              addr,
		ReadHeaderTimeout: 5 * time.Second,
	}

	log.Printf("listening on %s", addr)
	if err := srv.ListenAndServe(); err != nil {
		log.Fatalf("server: %v", err)
	}
}

func envOr(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
