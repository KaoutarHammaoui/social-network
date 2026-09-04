package migrations

import (
	"database/sql"
	"errors"
	"fmt"
	"log"

	"github.com/golang-migrate/migrate/v4"
	"github.com/golang-migrate/migrate/v4/database/sqlite"
	_ "github.com/golang-migrate/migrate/v4/source/file"
)

func RunMigrations(db *sql.DB) error {
	driver, err := sqlite.WithInstance(db, &sqlite.Config{})
	if err != nil {
		return fmt.Errorf("failed to create sqlite migration driver: %w", err)
	}

	m, err := migrate.NewWithDatabaseInstance("file://pkg/db/migrations/sqlite", "sqlite", driver)
	if err != nil {
		return fmt.Errorf("failed to instantiate migrate: %w", err)
	}

	v, dirty, err := m.Version()
	if err != nil && !errors.Is(err, migrate.ErrNilVersion) {
		return fmt.Errorf("failed to fetch schema version: %w", err)
	}

	if dirty {
		log.Printf("Detected dirty state at migration version %d. Initiating auto-recovery...", v)

		targetVersion := -1
		if v > 1 {
			targetVersion = int(v) - 1
		}

		log.Printf("Forcing migration version to %d to clear dirty state...", targetVersion)
		if err := m.Force(targetVersion); err != nil {
			return fmt.Errorf("failed to force clean version %d: %w", targetVersion, err)
		}

		log.Println("Dirty state successfully resolved.")
	}

	if err := m.Up(); err != nil && !errors.Is(err, migrate.ErrNoChange) {
		return fmt.Errorf("migration run failed: %w", err)
	}

	return nil
}
