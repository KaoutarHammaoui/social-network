package groups

import (
	"context"
)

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
