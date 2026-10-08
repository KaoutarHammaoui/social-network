package notifications

import (
	"errors"
)

var CantModifyErr = errors.New("not authorized to modify this notification")

type Service struct {
	repo *Repository
}

func NewService(repo *Repository) *Service {
	return &Service{repo: repo}
}

func (s *Service) Create(userID int, nType NotifType, referenceID int) (*Notification, error) {
	return s.repo.CreateNotification(userID, nType, referenceID)
}

func (s *Service) GetForUser(userID, limit, offset int) ([]Notification, error) {
	return s.repo.GetNotificationsForUser(userID, limit, offset)
}

func (s *Service) MarkAsRead(notificationID, requestingUserID int) error {
	notif, err := s.repo.GetNotificationByID(notificationID)
	if err != nil {
		return err
	}
	if notif.UserId != requestingUserID {
		return CantModifyErr
	}
	return s.repo.MarkAsRead(notificationID)
}

func (s *Service) GetUnreadCount(userID int) (int, error) {
	return s.repo.GetUnreadCount(userID)
}