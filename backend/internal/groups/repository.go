package groups

import (
	"context"
	"database/sql"
	"fmt"
)

// Repository is the only layer allowed to touch the database.
// Keep SQL here; nothing above this layer should import database/sql.
type Repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) CreateGroup(ctx context.Context, group *Group) error {
	const query = `
		INSERT INTO groups (
			creator_id,
			title,
			description,
			created_at
		) VALUES (?, ?, ?, ?)
	`

	result, err := r.db.ExecContext(
		ctx,
		query,
		group.CreatorID,
		group.Title,
		group.Description,
		group.CreatedAt,
	)
	if err != nil {
		return fmt.Errorf("groups: create group: %w", err)
	}

	id,err := result.LastInsertId()
	if err != nil {
		return err
	}

	group.ID = id

	return nil
}

func (r *Repository) GroupExists(title string) (bool,error) {
	query := `SELECT EXISTS(SELECT 1 FROM groups WHERE title = ? )`
	var existing bool 
	err := r.db.QueryRow(query,title).Scan(&existing)
	if err != nil {
		return false,err
	}
	return existing,nil
}

//	func (r *Repository) GetByID(ctx context.Context, id string) (*Group, error)
//	func (r *Repository) List(ctx context.Context) ([]Group, error)
//	func (r *Repository) Update(ctx context.Context, g *Group) error
//	func (r *Repository) Delete(ctx context.Context, id string) error
