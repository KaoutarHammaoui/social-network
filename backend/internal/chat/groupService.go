package chat

import (
	"context"
	"errors"
)

type GroupMembershipChecker interface {
	IsMember(ctx context.Context, groupID, userID int64) (bool, error)
	ListMemberIDs(ctx context.Context, groupID int64) ([]int, error)
}

var ErrNotGroupMember = errors.New("not a member of this group")

func (s *Service) SendGroupMsg(ctx context.Context, groupID int64, senderID int, content string) (*GroupMsg, error) {
	isMember, err := s.groupCheck.IsMember(ctx, groupID, int64(senderID))
	if err != nil {
		return nil, err
	}
	if !isMember {
		return nil, ErrNotGroupMember
	}
	return s.repo.CreateGroupMessage(groupID, senderID, content)
}

func (s *Service) GetGroupMessages(ctx context.Context, groupID int64, senderID int, limit, offset int) ([]GroupMsg, error) {
	isMember, err := s.groupCheck.IsMember(ctx, groupID, int64(senderID))
	if err != nil {
		return nil, err
	}
	if !isMember {
		return nil, ErrNotGroupMember
	}
	return s.repo.GetGroupMessages(groupID, limit, offset)
}