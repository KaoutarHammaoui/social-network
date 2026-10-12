import { apiFetch } from "./api";

export async function getNotifications(limit = 20, offset = 0) {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  return apiFetch(`/api/notifications?${params.toString()}`);
}

export async function markNotificationAsRead(notificationId) {
  return apiFetch(`/api/notifications/${notificationId}/read`, {
    method: "POST",
  });
}

export async function markAllNotificationsAsRead() {
  return apiFetch("/api/notifications/read-all", {
    method: "POST",
  });
}

export async function getUnreadNotificationCount() {
  return apiFetch("/api/notifications/unread-count");
}
