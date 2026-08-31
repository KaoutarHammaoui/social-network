package groups

// Service holds the business logic (validation, permissions, events).
// It depends only on the repository, never on the database directly.
type Service struct {
	repo *Repository
}

func NewService(repo *Repository) *Service {
	return &Service{repo: repo}
}

// TODO(groups): implement business logic, e.g.
//
//	func (s *Service) Create(ctx context.Context, in CreateGroupInput) (*Group, error)
//	func (s *Service) Get(ctx context.Context, id string) (*Group, error)
//	func (s *Service) List(ctx context.Context) ([]Group, error)
