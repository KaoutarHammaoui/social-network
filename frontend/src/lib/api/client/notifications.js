import { apiFetch } from "./api";
import { acceptFollowRequest, declineFollowRequest } from "./users";
import {
  acceptGroupInvitation,
  acceptGroupJoinRequest,
  declineGroupInvitation,
  declineGroupJoinRequest,
} from "./groups";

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

export function respondToNotification(notification, action) {
  if (notification.action_status !== "pending") {
    throw new Error("This request is no longer pending.");
  }

  const accept = action === "accept";
  if (notification.type === "follow_request" && notification.actor_id) {
    return accept
      ? acceptFollowRequest(notification.actor_id)
      : declineFollowRequest(notification.actor_id);
  }
  if (notification.type === "group_invitation") {
    return accept
      ? acceptGroupInvitation(notification.reference_id)
      : declineGroupInvitation(notification.reference_id);
  }
  if (notification.type === "group_join_request" && notification.group_id) {
    return accept
      ? acceptGroupJoinRequest(notification.group_id, notification.reference_id)
      : declineGroupJoinRequest(notification.group_id, notification.reference_id);
  }

  throw new Error("This notification has no available response action.");
}
