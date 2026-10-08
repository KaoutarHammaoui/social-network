"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { getGroupMessages } from "@/lib/api/client/chat";
import { chatSocket } from "@/lib/api/client/websocket";
import styles from "../chat/Chat.module.css";

const PAGE_SIZE = 20;

function compareMessages(a, b) {
  return (
    new Date(a.created_at) - new Date(b.created_at) ||
    Number(a.id) - Number(b.id)
  );
}

export default function GroupChat({ groupId }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const messagesRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    async function loadMessages() {
      setLoading(true);
      setError("");
      try {
        const response = await getGroupMessages(groupId, PAGE_SIZE, 0);
        if (!response.ok) {
          throw new Error("Could not load group messages.");
        }
        const history = await response.json();
        if (!cancelled) {
          setMessages((current) => {
            const byId = new Map(
              (history || []).map((message) => [message.id, message]),
            );
            current.forEach((message) => byId.set(message.id, message));
            return [...byId.values()].sort(compareMessages);
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not load group messages.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadMessages();
    return () => {
      cancelled = true;
    };
  }, [groupId]);

  useEffect(() => {
    function handleIncoming(event) {
      const message = event.message ?? event;
      if (Number(message.group_id) !== Number(groupId)) return;

      setMessages((current) =>
        current.some((item) => item.id === message.id)
          ? current
          : [...current, message].sort(compareMessages),
      );
    }

    chatSocket.on("group", handleIncoming);
    return () => chatSocket.off("group", handleIncoming);
  }, [groupId]);

  useLayoutEffect(() => {
    const container = messagesRef.current;
    if (container) container.scrollTop = container.scrollHeight;
  }, [messages, loading]);

  function handleSend(event) {
    event.preventDefault();
    const content = input.trim();
    if (!content) return;

    const sent = chatSocket.send({
      type: "group",
      group_id: Number(groupId),
      content,
    });
    if (!sent) {
      setError("Chat is not connected. Please try again.");
      return;
    }

    setError("");
    setInput("");
  }

  if (loading) {
    return <div className={styles.status}>Loading group messages…</div>;
  }

  return (
    <div className={styles.chatThread}>
      <div
        ref={messagesRef}
        className={styles.chatMessages}
        aria-label="Group messages"
      >
        {messages.length === 0 && (
          <p className={styles.status}>No messages yet. Start the conversation!</p>
        )}
        {messages.map((message) => {
          const isOwnMessage = Number(message.sender_id) === Number(user?.id);
          return (
            <div
              key={message.id}
              className={`${styles.message} ${
                isOwnMessage ? styles.messageOwn : styles.messageOther
              }`}
            >
              {!isOwnMessage && (
                <span className={styles.groupSender}>
                  User {message.sender_id}
                </span>
              )}
              <p>{message.content}</p>
            </div>
          );
        })}
      </div>

      {error && <p className={styles.error} role="alert">{error}</p>}
      <form className={styles.threadInput} onSubmit={handleSend}>
        <input
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Type a message..."
          aria-label="Group chat message"
        />
        <button type="submit" disabled={!input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}
