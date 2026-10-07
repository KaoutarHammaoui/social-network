"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getRecentConversations } from "@/lib/api/client/chat";
import styles from "./Chat.module.css";

function displayName(conversation) {
  const name = [conversation.first_name, conversation.last_name]
    .filter(Boolean)
    .join(" ");
  return conversation.nickname || name || "User";
}

export default function ConversationList({ selectedUserId }) {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadConversations() {
      try {
        const response = await getRecentConversations();
        if (!response.ok) {
          throw new Error("Could not load conversations.");
        }
        const data = await response.json();
        if (!cancelled) setConversations(data);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not load conversations.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadConversations();
    return () => {
      cancelled = true;
    };
  }, []);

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
                  <span className={styles.avatar} aria-hidden="true">
                    {name.charAt(0).toUpperCase()}
                  </span>
                  <span className={styles.conversationDetails}>
                    <span className={styles.conversationName}>{name}</span>
                    <span className={styles.lastMessage}>
                      {conversation.last_message}
                    </span>
                  </span>
                  <span className={styles.conversationMeta}>
                    <time dateTime={conversation.last_message_at}>
                      {new Date(conversation.last_message_at).toLocaleDateString()}
                    </time>
                    {conversation.unread_count > 0 && (
                      <span className={styles.unreadCount}>
                        {conversation.unread_count}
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
