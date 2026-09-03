package groups

import (
	"context"
	"errors"
	"fmt"
	"time"
)

// Service holds the business logic (validation, permissions, events).
// It depends only on the repository, never on the database directly.
var ErrInvalidInput = errors.New("invalid input")

type Service struct {
	repo *Repository
}

func NewService(repo *Repository) *Service {
	return &Service{repo: repo}
}

func (s *Service) CreateGroup(ctx context.Context, groupReq CreateGroupRequest) (*Group, error) {
	if !IsValidTitle(groupReq.Title) {
		return nil, fmt.Errorf("%w: invalid title", ErrInvalidInput)
	}

	if !IsValidDesc(groupReq.Description) {
		return nil, fmt.Errorf("%w: invalid description", ErrInvalidInput)
	}

	GroupExist, err := s.repo.GroupExists(groupReq.Title)
	if err != nil {
		return nil, fmt.Errorf("groups: error while check group existing %w", err)
	}

	if GroupExist {
		return nil, fmt.Errorf("%w: group already exists", ErrInvalidInput)
	}

	creatorID := "user-1"
	groupID, err := GenerateId()
	if err != nil {
		return nil, fmt.Errorf("groups: error while group id generation %w", err)
	}

	group := &Group{
		ID:          groupID,
		CreatorID:   creatorID,
		Title:       groupReq.Title,
		Description: groupReq.Description,
		CreatedAt:   time.Now().Unix(),
	}

	err = s.repo.CreateGroup(ctx, group)
	if err != nil {
		return nil, err
	}

	return group, nil
}

//	func (s *Service) Get(ctx context.Context, id string) (*Group, error)
//	func (s *Service) List(ctx context.Context) ([]Group, error)
