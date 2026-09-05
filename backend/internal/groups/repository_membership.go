package groups

import (
	"context"
)

// CreateInvitation inserts a pending invitation. TODO: SQL + tables.
func (r *Repository) CreateInvitation(ctx context.Context, inv *Invitation) error {
	return ErrNotImplemented
}

// GetInvitationByID fetches one invitation. TODO: SQL + tables.
func (r *Repository) GetInvitationByID(ctx context.Context, id string) (*Invitation, error) {
	return nil, ErrNotImplemented
}

// ListInvitationsForUser fetches a user's invitations. TODO: SQL + tables.
func (r *Repository) ListInvitationsForUser(ctx context.Context, userID string) ([]Invitation, error) {
	return nil, ErrNotImplemented
}

// UpdateInvitationStatus sets accepted/refused. TODO: SQL + tables.
func (r *Repository) UpdateInvitationStatus(ctx context.Context, id, status string) error {
	return ErrNotImplemented
}

// CreateJoinRequest inserts a pending join request. TODO: SQL + tables.
func (r *Repository) CreateJoinRequest(ctx context.Context, req *JoinRequest) error {
	return ErrNotImplemented
}

// ListJoinRequestsForGroup fetches pending requests for a group. TODO: SQL + tables.
func (r *Repository) ListJoinRequestsForGroup(ctx context.Context, groupID string) ([]JoinRequest, error) {
	return nil, ErrNotImplemented
}

// GetJoinRequestByID fetches one join request. TODO: SQL + tables.
func (r *Repository) GetJoinRequestByID(ctx context.Context, id string) (*JoinRequest, error) {
	return nil, ErrNotImplemented
}

// UpdateJoinRequestStatus sets accepted/refused. TODO: SQL + tables.
func (r *Repository) UpdateJoinRequestStatus(ctx context.Context, id, status string) error {
	return ErrNotImplemented
}

// AddMember inserts a group membership. TODO: SQL + tables.
func (r *Repository) AddMember(ctx context.Context, member *Member) error {
	return ErrNotImplemented
}

// ListMembersForGroup fetches a group's members. TODO: SQL + tables.
func (r *Repository) ListMembersForGroup(ctx context.Context, groupID string) ([]Member, error) {
	return nil, ErrNotImplemented
}

// GetMember fetches one membership. TODO: SQL + tables.
func (r *Repository) GetMember(ctx context.Context, groupID, userID string) (*Member, error) {
	return nil, ErrNotImplemented
}
