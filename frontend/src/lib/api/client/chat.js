import { apiFetch } from "./api";

export async function sendMessage(receiverId, content) {
  return apiFetch("/api/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ receiver_id: receiverId, content }),
  });
}

export async function getConversation(otherUserId, limit = 20, offset = 0) {
  return apiFetch(
    `/api/messages/${otherUserId}?limit=${limit}&offset=${offset}`,
  );
}

export async function getRecentConversations(limit = 20, offset = 0) {
  return apiFetch(`/api/messages?limit=${limit}&offset=${offset}`);
}

export async function markAsRead(messageId) {
  return apiFetch(`/api/messages/${messageId}/read`, {
    method: "POST",
  });
}

export async function markConversationAsRead(otherUserId) {
  return apiFetch(`/api/messages/${otherUserId}/read-all`, {
    method: "POST",
  });
}

export async function sendGroupMessage(groupId, content) {
  return apiFetch(`/api/groups/${groupId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
}

export async function getGroupMessages(groupId, limit = 20, offset = 0) {
  return apiFetch(
    `/api/groups/${groupId}/messages?limit=${limit}&offset=${offset}`,
  );
}
