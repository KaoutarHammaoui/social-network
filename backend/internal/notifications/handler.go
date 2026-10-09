package notifications

import (
	"net/http"
	"strconv"

	"social/pkg/httputil"
	"social/pkg/utils"
)

type Handler struct {
	svc *Service
}

func NewHandler(svc *Service) *Handler {
	return &Handler{svc: svc}
}

func (h *Handler) GetNotifications(w http.ResponseWriter, r *http.Request) {
	userID, ok := notificationUserID(r)
	if !ok {
		httputil.Error(w, http.StatusUnauthorized, "authentication required")
		return
	}

	limit := DefaultPageSize
	if raw := r.URL.Query().Get("limit"); raw != "" {
		parsed, err := strconv.Atoi(raw)
		if err != nil || parsed <= 0 {
			httputil.Error(w, http.StatusBadRequest, "limit must be a positive integer")
			return
		}
		limit = parsed
		if limit > MaxPageSize {
			limit = MaxPageSize
		}
	}
	offset := 0
	if raw := r.URL.Query().Get("offset"); raw != "" {
		parsed, err := strconv.Atoi(raw)
		if err != nil || parsed < 0 {
			httputil.Error(w, http.StatusBadRequest, "offset must be a non-negative integer")
			return
		}
		offset = parsed
	}

	notifs, err := h.svc.GetForUser(r.Context(), userID, limit, offset)
	if err != nil {
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, msg)
		return
	}

	httputil.JSON(w, http.StatusOK, notifs)
}

func (h *Handler) MarkAsRead(w http.ResponseWriter, r *http.Request) {
	userID, ok := notificationUserID(r)
	if !ok {
		httputil.Error(w, http.StatusUnauthorized, "authentication required")
		return
	}

	notifID, err := strconv.Atoi(r.PathValue("id"))
	if err != nil || notifID <= 0 {
		httputil.Error(w, http.StatusBadRequest, "invalid notification id")
		return
	}

	if err := h.svc.MarkAsRead(r.Context(), notifID, userID); err != nil {
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, msg)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) MarkAllAsRead(w http.ResponseWriter, r *http.Request) {
	userID, ok := notificationUserID(r)
	if !ok {
		httputil.Error(w, http.StatusUnauthorized, "authentication required")
		return
	}

	if err := h.svc.MarkAllAsRead(r.Context(), userID); err != nil {
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, msg)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) GetUnreadCount(w http.ResponseWriter, r *http.Request) {
	userID, ok := notificationUserID(r)
	if !ok {
		httputil.Error(w, http.StatusUnauthorized, "authentication required")
		return
	}

	count, err := h.svc.GetUnreadCount(r.Context(), userID)
	if err != nil {
		status, msg := ErrorNormalizer(err)
		httputil.Error(w, status, msg)
		return
	}

	httputil.JSON(w, http.StatusOK, map[string]int{"unread_count": count})
}

func notificationUserID(r *http.Request) (int, bool) {
	userID, ok := r.Context().Value(utils.UserIdContextKey).(int)
	return userID, ok && userID > 0
}