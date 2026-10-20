package notifications

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
)

var (
	CantModifyErr              = errors.New("not authorized to modify this notification")
	ErrNotificationNotFound    = errors.New("notification not found")
	ErrInvalidNotificationType = errors.New("invalid notification type")
	ErrInvalidNotification     = errors.New("invalid notification")
	ErrInvalidPagination       = errors.New("invalid notification pagination")
)

const (
	DefaultPageSize = 20
	MaxPageSize     = 100
)

type Service struct {
	repo     *Repository
	realtime interface {
		SendToUser(userID int, msg []byte) bool
	}
}

func NewService(repo *Repository) *Service {
	return &Service{repo: repo}
}

func (s *Service) SetRealtimePublisher(publisher interface {
	SendToUser(userID int, msg []byte) bool
}) {
	s.realtime = publisher
}

func (s *Service) Create(ctx context.Context, userID int, nType NotifType, referenceID int64) (*Notification, error) {
	if !isValidNotificationType(nType) {
		return nil, ErrInvalidNotificationType
	}
	if userID <= 0 || referenceID <= 0 {
		return nil, fmt.Errorf("%w: user and reference IDs must be positive", ErrInvalidNotification)
	}
	notification, err := s.repo.CreateNotification(ctx, userID, nType, referenceID)
	if err != nil {
		return nil, err
	}
	if s.realtime != nil {
		if message, err := json.Marshal(map[string]any{
			"type":         "notification",
			"notification": notification,
		}); err == nil {
			s.realtime.SendToUser(userID, message)
		}
	}
	return notification, nil
}

func (s *Service) CreateNotification(ctx context.Context, userID int, nType string, referenceID int64) error {
	_, err := s.Create(ctx, userID, NotifType(nType), referenceID)
	return err
}

func (s *Service) PublishNotificationDeleted(userID int, notificationType string, referenceID int64) {
	if s.realtime == nil {
		return
	}
	message, err := json.Marshal(map[string]any{
		"type":              "notification_deleted",
		"user_id":           userID,
		"notification_type": notificationType,
		"reference_id":      referenceID,
	})
	if err != nil {
		return
	}
	s.realtime.SendToUser(userID, message)
}

func (s *Service) GetForUser(ctx context.Context, userID, limit, offset int) ([]Notification, error) {
	if userID <= 0 || limit <= 0 || limit > MaxPageSize || offset < 0 {
		return nil, ErrInvalidPagination
	}
	return s.repo.GetNotificationsForUser(ctx, userID, limit, offset)
}

func (s *Service) MarkAsRead(ctx context.Context, notificationID, requestingUserID int) error {
	if notificationID <= 0 || requestingUserID <= 0 {
		return ErrNotificationNotFound
	}
	notif, err := s.repo.GetNotificationByID(ctx, notificationID)
	if errors.Is(err, sql.ErrNoRows) {
		return ErrNotificationNotFound
	}
	if err != nil {
		return err
	}
	if notif.UserID != requestingUserID {
		return CantModifyErr
	}
	return s.repo.MarkAsRead(ctx, notificationID, requestingUserID)
}

func (s *Service) MarkAllAsRead(ctx context.Context, userID int) error {
	if userID <= 0 {
		return ErrInvalidPagination
	}
	return s.repo.MarkAllAsRead(ctx, userID)
}

func (s *Service) GetUnreadCount(ctx context.Context, userID int) (int, error) {
	if userID <= 0 {
		return 0, ErrInvalidPagination
	}
	return s.repo.GetUnreadCount(ctx, userID)
}

func isValidNotificationType(nType NotifType) bool {
	switch nType {
	case FollowRequest, NewFollower, GroupInvitation, GroupJoinRequest, Event:
		return true
	default:
		return false
	}
}
