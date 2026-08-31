package groups

// Group mirrors the groups table
// (pkg/db/migrations/sqlite/000004_create_groups.up.sql).
type Group struct {
	ID          string `json:"id"`
	CreatorID   string `json:"creatorId"`
	Title       string `json:"title"`
	Description string `json:"description"`
	CreatedAt   int64  `json:"createdAt"` // unix seconds
}

// CreateGroupInput is the request body for creating a group.
type CreateGroupInput struct {
	Title       string `json:"title"`
	Description string `json:"description"`
}
