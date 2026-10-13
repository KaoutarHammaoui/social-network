package chat

import (
	"context"
	"errors"
)

type UserCHekcer interface {
	IsFollowing(ctx context.Context, followeID, followingID int) (bool, error)
}

type Service struct {
	repo       *Repositiry
	userCheck  UserCHekcer
	groupCheck GroupMembershipChecker
}

var (
	ErrCantMsg = errors.New("cannot send a message")
	Err401     = errors.New("unauthorized")
)

func NewService(repo *Repositiry, userCheck UserCHekcer, groupCheck GroupMembershipChecker) *Service {
	return &Service{repo: repo, userCheck: userCheck, groupCheck: groupCheck}
}

func (s *Service) canSendPrivateMessage(ctx context.Context, fstUser, ndUser int) (bool, error) {
	respFstUser, err := s.userCheck.IsFollowing(ctx, fstUser, ndUser)
	if err != nil {
		return false, err
	}
	if respFstUser {
		return true, nil
	}
	respNdUser, errNd := s.userCheck.IsFollowing(ctx, ndUser, fstUser)
	if errNd != nil {
		return false, errNd
	}
	if respNdUser {
		return true, nil
	}
	return false, nil
}

func (s *Service) canViewConversation(ctx context.Context, fstUser, ndUser int) (bool, error) {
	canSend, err := s.canSendPrivateMessage(ctx, fstUser, ndUser)
	if err != nil || canSend {
		return canSend, err
	}
	return s.repo.HasConversation(ctx, fstUser, ndUser)
}

func (s *Service) SendMsg(ctx context.Context, sendeId, receiverID int, content string) (*Message, error) {
	canSend, err := s.canSendPrivateMessage(ctx, sendeId, receiverID)
	if err != nil {
		return nil, err
	}
	if !canSend {
		return nil, ErrCantMsg

	}
	return s.repo.CreateMessage(sendeId, receiverID, content)
}

func (s *Service) GetConversation(ctx context.Context, senderID, ReceiverID, limit, offset int) ([]Message, error) {
	canView, err := s.canViewConversation(ctx, senderID, ReceiverID)
	if err != nil {
		return nil, err
	}
	if !canView {
		return nil, ErrCantMsg
	}

	conv, err := s.repo.GetConversation(senderID, ReceiverID, limit, offset)
	if err != nil {
		return nil, err
	}
	return conv, nil
}

func (s *Service) GetRecentConversations(ctx context.Context, userID, limit, offset int) ([]ConversationSummary, error) {
	return s.repo.GetRecentConversations(ctx, userID, limit, offset)
}

func (s *Service) MArkASRead(ctx context.Context, msgId, requesterUSerrID int) error {
	msg, err := s.repo.GetMessageByID(msgId)
	if err != nil {
		return err
	}
	if msg.Receiver_id != requesterUSerrID {
		return Err401
	}
	return s.repo.MarkASREad(msgId)
}

func (s *Service) MarkConversationAsRead(ctx context.Context, userID, otherUserID int) error {
	canView, err := s.canViewConversation(ctx, userID, otherUserID)
	if err != nil {
		return err
	}
	if !canView {
		return ErrCantMsg
	}
	return s.repo.MarkConversationAsRead(ctx, userID, otherUserID)
}
