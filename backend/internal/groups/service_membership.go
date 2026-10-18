package groups

import (
	"context"
	"fmt"
	"time"
)

func (s *Service) InviteUser(ctx context.Context, groupID int64, req InviteUserRequest) error {
	group, err := s.repo.GetGroupByID(ctx, groupID)
	if err != nil {
		return err
	}

	userID := userIDFromContext(ctx)
	if group.CreatorID != userID {
		member, err := s.repo.IsMember(ctx, groupID, userID)
		if err != nil {
			return err
		}
		if !member {
			return fmt.Errorf("%w: only members can invite users", ErrForbidden)
		}
	}

	if req.UserID == userID {
		return fmt.Errorf("%w: you cannot invite yourself", ErrInvalidInput)
	}

	member, err := s.repo.IsMember(ctx, groupID, req.UserID)
	if err != nil {
		return err
	}
	if member {
		return fmt.Errorf("%w: user is already a member", ErrInvalidInput)
	}

	pending, err := s.repo.HasPendingInvitation(ctx, groupID, req.UserID)
	if err != nil {
		return err
	}
	if pending {
		return fmt.Errorf("%w: invitation already sent", ErrInvalidInput)
	}

	inv := &Invitation{
		GroupID:   groupID,
		InviterID: userID,
		InviteeID: req.UserID,
		Status:    statusPending,
		CreatedAt: time.Now().Unix(),
	}
	if err := s.repo.CreateInvitation(ctx, inv); err != nil {
		return err
	}
	return s.createNotification(ctx, int64(req.UserID), "group_invitation", inv.ID)
}

func (s *Service) ListMyInvitations(ctx context.Context) ([]Invitation, error) {
	return s.repo.ListInvitationsForUser(ctx, userIDFromContext(ctx))
}

func (s *Service) AcceptInvitation(ctx context.Context, invitationID int64) error {
	inv, err := s.repo.GetInvitationByID(ctx, invitationID)
	if err != nil {
		return err
	}

	userID := userIDFromContext(ctx)
	if inv.InviteeID != userID {
		return fmt.Errorf("%w: invitation is not yours", ErrForbidden)
	}
	if inv.Status != statusPending {
		return fmt.Errorf("%w: invitation already handled", ErrInvalidInput)
	}

	tx, err := s.repo.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if err := s.repo.UpdateInvitationStatus(ctx, tx, invitationID, statusAccepted); err != nil {
		return err
	}
	if err := s.repo.AddMember(ctx, tx, &Member{GroupID: inv.GroupID, UserID: userID}); err != nil {
		return err
	}
	if err := s.repo.ResolvePendingJoinRequest(ctx, tx, inv.GroupID, userID); err != nil {
		return err
	}

	return tx.Commit()
}

func (s *Service) RefuseInvitation(ctx context.Context, invitationID int64) error {
	inv, err := s.repo.GetInvitationByID(ctx, invitationID)
	if err != nil {
		return err
	}

	if inv.InviteeID != userIDFromContext(ctx) {
		return fmt.Errorf("%w: invitation is not yours", ErrForbidden)
	}
	if inv.Status != statusPending {
		return fmt.Errorf("%w: invitation already handled", ErrInvalidInput)
	}

	return s.repo.UpdateInvitationStatus(ctx, nil, invitationID, statusRefused)
}

func (s *Service) RequestToJoin(ctx context.Context, groupID int64) error {
	group, err := s.repo.GetGroupByID(ctx, groupID)
	if err != nil {
		return err
	}

	userID := userIDFromContext(ctx)
	if group.CreatorID == userID {
		return fmt.Errorf("%w: you already belong to the group", ErrInvalidInput)
	}

	member, err := s.repo.IsMember(ctx, groupID, userID)
	if err != nil {
		return err
	}
	if member {
		return fmt.Errorf("%w: you are already a member", ErrInvalidInput)
	}

	pending, err := s.repo.HasPendingJoinRequest(ctx, groupID, userID)
	if err != nil {
		return err
	}
	if pending {
		return fmt.Errorf("%w: join request already pending", ErrInvalidInput)
	}

	req := &JoinRequest{
		GroupID:   groupID,
		UserID:    userID,
		Status:    statusPending,
		CreatedAt: time.Now().Unix(),
	}
	if err := s.repo.CreateJoinRequest(ctx, req); err != nil {
		return err
	}
	return s.createNotification(ctx, group.CreatorID, "group_join_request", req.ID)
}

func (s *Service) ListJoinRequests(ctx context.Context, groupID int64) ([]JoinRequest, error) {
	if _, err := s.requireCreator(ctx, groupID); err != nil {
		return nil, err
	}
	return s.repo.ListJoinRequestsForGroup(ctx, groupID)
}

func (s *Service) AcceptJoinRequest(ctx context.Context, groupID, requestID int64) error {
	if _, err := s.requireCreator(ctx, groupID); err != nil {
		return err
	}

	req, err := s.repo.GetJoinRequestByID(ctx, requestID)
	if err != nil {
		return err
	}
	if req.GroupID != groupID {
		return fmt.Errorf("%w: join request not found", ErrNotFound)
	}
	if req.Status != statusPending {
		return fmt.Errorf("%w: join request already handled", ErrInvalidInput)
	}

	tx, err := s.repo.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if err := s.repo.UpdateJoinRequestStatus(ctx, tx, requestID, statusAccepted); err != nil {
		return err
	}
	if err := s.repo.AddMember(ctx, tx, &Member{GroupID: groupID, UserID: req.UserID}); err != nil {
		return err
	}

	if err := s.repo.ResolvePendingInvitation(ctx, tx, groupID, req.UserID); err != nil {
		return err
	}

	return tx.Commit()
}

func (s *Service) RefuseJoinRequest(ctx context.Context, groupID, requestID int64) error {
	if _, err := s.requireCreator(ctx, groupID); err != nil {
		return err
	}

	req, err := s.repo.GetJoinRequestByID(ctx, requestID)
	if err != nil {
		return err
	}
	if req.GroupID != groupID {
		return fmt.Errorf("%w: join request not found", ErrNotFound)
	}
	if req.Status != statusPending {
		return fmt.Errorf("%w: join request already handled", ErrInvalidInput)
	}

	return s.repo.UpdateJoinRequestStatus(ctx, nil, requestID, statusRefused)
}

func (s *Service) ListMembers(ctx context.Context, groupID int64, search, page string) ([]MemberResponse, error) {
	if _, err := s.requireMember(ctx, groupID); err != nil {
		return nil, err
	}

	limit, offset, err := parsePagination(page)
	if err != nil {
		return nil, err
	}

	return s.repo.ListMembersForGroup(ctx, groupID, search, limit, offset)
}

func (s *Service) ListNonMembers(ctx context.Context, groupID int64, search, page string) ([]MemberResponse, error) {
	if _, err := s.requireMember(ctx, groupID); err != nil {
		return nil, err
	}

	limit, offset, err := parsePagination(page)
	if err != nil {
		return nil, err
	}

	return s.repo.ListNonMembers(ctx, groupID, search, limit, offset)
}

func (s *Service) GetMember(ctx context.Context, groupID, userID int64) (*MemberResponse, error) {
	if _, err := s.requireMember(ctx, groupID); err != nil {
		return nil, err
	}
	return s.repo.GetMember(ctx, groupID, userID)
}
