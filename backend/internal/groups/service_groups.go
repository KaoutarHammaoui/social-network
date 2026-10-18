package groups

import (
	"context"
	"errors"
	"fmt"
	"time"

	"social/pkg/utils"
)

// Service holds the business logic (validation, permissions, events).
// It depends only on the repository, never on the database directly.
var (
	ErrInvalidInput = errors.New("invalid input")
	ErrForbidden    = errors.New("forbidden")
)

type Service struct {
	repo          *Repository
	notifications NotificationCreator
}

type NotificationCreator interface {
	CreateNotification(ctx context.Context, userID int, notificationType string, referenceID int64) error
}

func NewService(repo *Repository) *Service {
	return &Service{repo: repo}
}

func (s *Service) SetNotificationCreator(creator NotificationCreator) {
	s.notifications = creator
}

func (s *Service) createNotification(ctx context.Context, userID int64, notificationType string, referenceID int64) error {
	if s.notifications == nil {
		return fmt.Errorf("group notifications are not configured")
	}
	if err := s.notifications.CreateNotification(ctx, int(userID), notificationType, referenceID); err != nil {
		return fmt.Errorf("groups: create %s notification: %w", notificationType, err)
	}
	return nil
}

func (s *Service) CreateGroup(ctx context.Context, groupReq CreateGroupRequest) (*Group, error) {
	groupReq.Title = utils.CleanText(groupReq.Title)
	groupReq.Description = utils.CleanText(groupReq.Description)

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

	if err := s.repo.CreateGroup(ctx, group); err != nil {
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
	group, err := s.repo.GetGroupByID(ctx, id)
	if err != nil {
		return nil, err
	}
	userID := userIDFromContext(ctx)
	isMember, err := s.repo.IsMember(ctx, id, userID)
	if err != nil {
		return nil, err
	}
	if !isMember {
		return nil, fmt.Errorf("%w: only the group members can see the group", ErrForbidden)
	}
	return group, nil
}

func (s *Service) IsMember(ctx context.Context, groupID, userID int64) (bool, error) {
	return s.repo.IsMember(ctx, groupID, userID)
}

func (s *Service) ListMemberIDs(ctx context.Context, groupID int64) ([]int, error) {
	members, err := s.repo.ListMembersForGroup(ctx, groupID, "", 100000, 0)
	if err != nil {
		return nil, err
	}
	memberIDs := make([]int, 0, len(members))
	for _, member := range members {
		memberIDs = append(memberIDs, int(member.UserID))
	}
	return memberIDs, nil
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
