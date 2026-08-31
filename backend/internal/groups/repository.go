package groups

import (
	"database/sql"
)

// Repository is the only layer allowed to touch the database.
// Keep SQL here; nothing above this layer should import database/sql.
type Repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) *Repository {
	return &Repository{db: db}
}

// TODO(groups): implement persistence, e.g.
//
//	func (r *Repository) Create(ctx context.Context, g *Group) error
//	func (r *Repository) GetByID(ctx context.Context, id string) (*Group, error)
//	func (r *Repository) List(ctx context.Context) ([]Group, error)
//	func (r *Repository) Update(ctx context.Context, g *Group) error
//	func (r *Repository) Delete(ctx context.Context, id string) error
