package groups

import (
	"context"
	"errors"
	"fmt"
	"time"
)

// Service holds the business logic (validation, permissions, events).
// It depends only on the repository, never on the database directly.
var (
	ErrInvalidInput = errors.New("invalid input")
	ErrForbidden    = errors.New("forbidden")
)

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

	groupExists, err := s.repo.GroupExists(groupReq.Title)
	if err != nil {
		return nil, fmt.Errorf("groups: error while check group existing %w", err)
	}

	if groupExists {
		return nil, fmt.Errorf("%w: group already exists", ErrInvalidInput)
	}

	group := &Group{
		CreatorID:   userIDFromContext(ctx),
		Title:       groupReq.Title,
		Description: groupReq.Description,
		CreatedAt:   time.Now().Unix(),
	}

	err = s.repo.CreateGroup(ctx, group)
	if err != nil {
		return nil, err
	}

	if err := s.repo.AddMember(ctx, &Member{GroupID: group.ID, UserID: group.CreatorID}); err != nil {
		return nil, err
	}

	return group, nil
}

func (s *Service) ListGroups(ctx context.Context, search, page string, mine bool) ([]Group, error) {
	userID := userIDFromContext(ctx)

	limit, offset, err := parsePagination(page)
	if err != nil {
		return nil, err
	}

	if mine {
		return s.repo.ListMyGroups(ctx, userID, limit, offset)
	}

	if search == "" {
		return s.repo.ListGroups(ctx, userID, limit, offset)
	}

	return s.repo.SearchGroups(ctx, search, userID, limit, offset)
}

func (s *Service) GetGroupDetails(ctx context.Context, id int64) (*Group, error) {
	userID := userIDFromContext(ctx)
	isMember, err := s.repo.IsMember(ctx, id, userID)
	if err != nil {
		return nil, err
	}
	if !isMember {
		return nil, fmt.Errorf("%w: only the group members can see the group", ErrForbidden)
	}
	return s.repo.GetGroupByID(ctx, id)
}

func (s *Service) requireMember(ctx context.Context, groupID int64) (*Group, error) {
	group, err := s.repo.GetGroupByID(ctx, groupID)
	if err != nil {
		return nil, err
	}

	userID := userIDFromContext(ctx)
	if group.CreatorID == userID {
		return group, nil
	}

	member, err := s.repo.IsMember(ctx, group.ID, userID)
	if err != nil {
		return nil, err
	}
	if !member {
		return nil, fmt.Errorf("%w: only members can do that", ErrForbidden)
	}
	return group, nil
}

func (s *Service) requireCreator(ctx context.Context, groupID int64) (*Group, error) {
	group, err := s.repo.GetGroupByID(ctx, groupID)
	if err != nil {
		return nil, err
	}

	if group.CreatorID != userIDFromContext(ctx) {
		return nil, fmt.Errorf("%w: only the group creator can do that", ErrForbidden)
	}
	return group, nil
}
