"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { getRecentConversations } from "@/lib/api/client/chat";
import { useAuth } from "@/components/AuthProvider";
import { chatSocket } from "@/lib/api/client/websocket";
import styles from "./Chat.module.css";

function displayName(conversation) {
  const name = [conversation.first_name, conversation.last_name]
    .filter(Boolean)
    .join(" ");
  return conversation.nickname || name || "User";
}

export default function ConversationList({ selectedUserId }) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState(() => new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const loadSequence = useRef(0);

  const loadConversations = useCallback(async () => {
    const sequence = ++loadSequence.current;
    try {
      const response = await getRecentConversations();
      if (!response.ok) {
        throw new Error("Could not load conversations.");
      }
      const data = await response.json();
      if (sequence !== loadSequence.current) return;
      setConversations(data);
      setError("");
    } catch (err) {
      if (sequence !== loadSequence.current) return;
      setError(err.message || "Could not load conversations.");
    } finally {
      if (sequence === loadSequence.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    function handlePrivateMessage(event) {
      const message = event.message ?? event;
      const currentUserId = Number(user?.id);
      const senderId = Number(message.sender_id);
      const receiverId = Number(message.receiver_id);
      if (
        !currentUserId ||
        (senderId !== currentUserId && receiverId !== currentUserId)
      ) {
        return;
      }

      const otherUserId =
        senderId === currentUserId ? receiverId : senderId;
      const lastMessageAt = message.created_at || new Date().toISOString();

      setConversations((current) =>
        current
          .map((conversation) =>
            Number(conversation.other_user_id) === otherUserId
              ? {
                  ...conversation,
                  last_message: message.content,
                  last_message_at: lastMessageAt,
                }
              : conversation,
          )
          .sort(
            (a, b) =>
              new Date(b.last_message_at) - new Date(a.last_message_at),
          ),
      );

      loadConversations();
    }

    function handleSocketConnected() {
      loadConversations();
      chatSocket.send({ type: "presence_request" });
    }

    function handlePresenceSnapshot(event) {
      setOnlineUsers(
        new Set(Array.isArray(event.users) ? event.users.map(Number) : []),
      );
    }

    function handlePresenceUpdate(event) {
      const userId = Number(event.user_id);
      if (!Number.isInteger(userId) || userId <= 0) return;

      setOnlineUsers((current) => {
        const updated = new Set(current);
        if (event.is_online) {
          updated.add(userId);
        } else {
          updated.delete(userId);
        }
        return updated;
      });
    }

    window.addEventListener("messages:read", loadConversations);
    window.addEventListener("conversations:refresh", loadConversations);
    chatSocket.on("private", handlePrivateMessage);
    chatSocket.on("connected", handleSocketConnected);
    chatSocket.on("presence_snapshot", handlePresenceSnapshot);
    chatSocket.on("presence", handlePresenceUpdate);
    Promise.resolve().then(loadConversations);
    if (chatSocket.isConnected()) {
      chatSocket.send({ type: "presence_request" });
    }
    return () => {
      loadSequence.current += 1;
      window.removeEventListener("messages:read", loadConversations);
      window.removeEventListener("conversations:refresh", loadConversations);
      chatSocket.off("private", handlePrivateMessage);
      chatSocket.off("connected", handleSocketConnected);
      chatSocket.off("presence_snapshot", handlePresenceSnapshot);
      chatSocket.off("presence", handlePresenceUpdate);
    };
  }, [loadConversations, user?.id]);

  return (
    <section className={styles.conversationList} aria-label="Conversations">
      <h2>Your conversations</h2>
      {loading && <p className={styles.status}>Loading conversations…</p>}
      {!loading && error && <p className={styles.error}>{error}</p>}
      {!loading && !error && conversations.length === 0 && (
        <p className={styles.status}>
          No conversations yet. Send someone a message to get started.
        </p>
      )}
      {!loading && !error && conversations.length > 0 && (
        <ul className={styles.conversationItems}>
          {conversations.map((conversation) => {
            const name = displayName(conversation);
            const isSelected =
              Number(selectedUserId) === conversation.other_user_id;
            return (
              <li key={conversation.other_user_id}>
                <Link
                  href={`/messages/${conversation.other_user_id}`}
                  className={`${styles.conversation} ${
                    isSelected ? styles.selected : ""
                  }`}
                  aria-current={isSelected ? "page" : undefined}
                >
                  <span
                    className={styles.avatar}
                    role="img"
                    aria-label={`${name}, ${
                      onlineUsers.has(Number(conversation.other_user_id))
                        ? "online"
                        : "offline"
                    }`}
                  >
                    <span aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
                    <span
                      className={`${styles.presenceIndicator} ${
                        onlineUsers.has(Number(conversation.other_user_id))
                          ? styles.online
                          : styles.offline
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                  <span className={styles.conversationDetails}>
                    <span className={styles.conversationName}>{name}</span>
                    <span className={styles.lastMessage}>
                      {conversation.last_message || "Start a conversation"}
                    </span>
                  </span>
                  <span className={styles.conversationMeta}>
                    <time dateTime={conversation.last_message_at}>
                      {new Date(conversation.last_message_at).toLocaleDateString()}
                    </time>
                    {conversation.unread_count > 0 && (
                      <span
                        className={styles.unreadCount}
                        aria-label={`${conversation.unread_count} unread messages`}
                      >
                        {conversation.unread_count > 99
                          ? "99+"
                          : conversation.unread_count}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
