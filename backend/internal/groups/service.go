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
var ErrNotImplemented = errors.New("not implemented")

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

	group := &Group{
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

func (s *Service) ListGroups(ctx context.Context) ([]Group, error) {
	groups, err := s.repo.ListGroups(ctx)
	if err != nil {
		return nil, err
	}
	return groups, nil
}

func (s *Service) GetGroupDetails(ctx context.Context, id string) (*Group, error) {
	group, err := s.repo.GetGroupByID(ctx, id)
	if err != nil {
		return nil,err
	}
	return group, nil
}

// InviteUser covers POST /api/groups/{id}/invite.
func (s *Service) InviteUser(ctx context.Context, groupID string, req InviteUserRequest) error {
	return ErrNotImplemented
}

// ListMyInvitations covers GET /api/groups/invitations.
func (s *Service) ListMyInvitations(ctx context.Context, userID string) ([]Invitation, error) {
	return nil, ErrNotImplemented
}

// AcceptInvitation covers POST /api/groups/invitations/{id}/accept.
func (s *Service) AcceptInvitation(ctx context.Context, invitationID string) error {
	return ErrNotImplemented
}

// RefuseInvitation covers POST /api/groups/invitations/{id}/refuse.
func (s *Service) RefuseInvitation(ctx context.Context, invitationID string) error {
	return ErrNotImplemented
}

// RequestToJoin covers POST /api/groups/{id}/requests.
func (s *Service) RequestToJoin(ctx context.Context, groupID string) error {
	return ErrNotImplemented
}

// ListJoinRequests covers GET /api/groups/{id}/requests.
func (s *Service) ListJoinRequests(ctx context.Context, groupID string) ([]JoinRequest, error) {
	return nil, ErrNotImplemented
}

// AcceptJoinRequest covers POST /api/groups/{id}/requests/{requestId}/accept.
func (s *Service) AcceptJoinRequest(ctx context.Context, groupID, requestID string) error {
	return ErrNotImplemented
}

// RefuseJoinRequest covers POST /api/groups/{id}/requests/{requestId}/refuse.
func (s *Service) RefuseJoinRequest(ctx context.Context, groupID, requestID string) error {
	return ErrNotImplemented
}

// ListMembers covers GET /api/groups/{id}/members.
func (s *Service) ListMembers(ctx context.Context, groupID string) ([]Member, error) {
	return nil, ErrNotImplemented
}

// GetMember covers GET /api/groups/{id}/members/{userId}.
func (s *Service) GetMember(ctx context.Context, groupID, userID string) (*Member, error) {
	return nil, ErrNotImplemented
}

// CreateGroupPost covers POST /api/groups/{id}/posts.
func (s *Service) CreateGroupPost(ctx context.Context, groupID string, req CreateGroupPostRequest) (*GroupPost, error) {
	return nil, ErrNotImplemented
}

// ListGroupPosts covers GET /api/groups/{id}/posts.
func (s *Service) ListGroupPosts(ctx context.Context, groupID string) ([]GroupPost, error) {
	return nil, ErrNotImplemented
}

// GetGroupPost covers GET /api/groups/{id}/posts/{postId}.
func (s *Service) GetGroupPost(ctx context.Context, groupID, postID string) (*GroupPost, error) {
	return nil, ErrNotImplemented
}

// CreateComment covers POST /api/groups/{id}/posts/{postId}/comments.
func (s *Service) CreateComment(ctx context.Context, groupID, postID string, req CreateCommentRequest) (*Comment, error) {
	return nil, ErrNotImplemented
}

// ListComments covers GET /api/groups/{id}/posts/{postId}/comments.
func (s *Service) ListComments(ctx context.Context, groupID, postID string) ([]Comment, error) {
	return nil, ErrNotImplemented
}

// CreateEvent covers POST /api/groups/{id}/events.
func (s *Service) CreateEvent(ctx context.Context, groupID string, req CreateEventRequest) (*Event, error) {
	return nil, ErrNotImplemented
}

// ListEvents covers GET /api/groups/{id}/events.
func (s *Service) ListEvents(ctx context.Context, groupID string) ([]Event, error) {
	return nil, ErrNotImplemented
}

// GetEvent covers GET /api/groups/{id}/events/{eventId}.
func (s *Service) GetEvent(ctx context.Context, groupID, eventID string) (*Event, error) {
	return nil, ErrNotImplemented
}

// RespondToEvent covers POST /api/groups/{id}/events/{eventId}/response.
func (s *Service) RespondToEvent(ctx context.Context, groupID, eventID string, req RespondEventRequest) error {
	return ErrNotImplemented
}
