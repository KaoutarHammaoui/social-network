import { apiFetch } from "./api";

export async function getNotifications(limit = 20, offset = 0) {
  return apiFetch(`/api/notifications?limit=${limit}&offset=${offset}`);
}

export async function markNotificationAsRead(notificationId) {
  return apiFetch(`/api/notifications/${notificationId}/read`, {
    method: "POST",
  });
}

export async function getUnreadNotificationCount() {
  return apiFetch("/api/notifications/unread-count");
}
