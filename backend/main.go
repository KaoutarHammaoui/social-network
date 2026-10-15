package main

import (
	"log"
	"net/http"
	"os"
	"path/filepath"
	"time"

	"social/pkg/db/migrations"
	"social/pkg/db/sqlite"
	"social/server"
	"social/pkg/utils"
)

func main() {
	dbPath := envOr("DB_PATH", "./pkg/db/social.db")
	addr := ":" + envOr("PORT", "8080")

	if dir := filepath.Dir(dbPath); dir != "" && dir != "." {
		if err := os.MkdirAll(dir, 0o755); err != nil {
			log.Fatalf("failed to create db directory: %v", err)
		}
	}

	db, err := sqlite.Connect(dbPath)
	if err != nil {
		log.Fatalf("db: %v", err)
	}
	defer db.Close()

	if err := migrations.RunMigrations(db); err != nil {
		log.Fatalf("migrations: %v", err)
	}

	srv := &http.Server{
		Handler:           server.NewServer(db),
		Addr:              addr,
		ReadHeaderTimeout: 5 * time.Second,
	}
	ip,_ := utils.GetLocalIP()
	log.Printf("Local IP: %s",ip )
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
