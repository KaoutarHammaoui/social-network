"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import EmojiPicker from "@/components/chat/EmojiPicker";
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
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");
  const messagesRef = useRef(null);
  const loadedHistoryCountRef = useRef(0);
  const hasMoreRef = useRef(false);
  const loadingOlderRef = useRef(false);
  const pendingScrollRef = useRef(null);
  const stickToBottomRef = useRef(true);

  useEffect(() => {
    let cancelled = false;

    async function loadMessages() {
      setLoading(true);
      setError("");
      setMessages([]);
      setHasMore(false);
      hasMoreRef.current = false;
      loadedHistoryCountRef.current = 0;
      stickToBottomRef.current = true;
      try {
        const response = await getGroupMessages(groupId, PAGE_SIZE, 0);
        if (!response.ok) {
          throw new Error("Could not load group messages.");
        }
        const history = (await response.json()) || [];
        if (!cancelled) {
          loadedHistoryCountRef.current = history.length;
          hasMoreRef.current = history.length === PAGE_SIZE;
          setHasMore(hasMoreRef.current);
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

  async function loadOlderMessages() {
    if (
      loadingOlderRef.current ||
      !hasMoreRef.current ||
      !messagesRef.current
    ) {
      return;
    }

    loadingOlderRef.current = true;
  setLoadingOlder(true);
    const container = messagesRef.current;
    const previousHeight = container.scrollHeight;
    const previousTop = container.scrollTop;

    try {
      const response = await getGroupMessages(
        groupId,
        PAGE_SIZE,
        loadedHistoryCountRef.current,
      );
      if (!response.ok) {
        throw new Error("Could not load older group messages.");
      }

      const olderMessages = (await response.json()) || [];
      if (olderMessages.length === 0) {
        hasMoreRef.current = false;
        setHasMore(false);
        return;
      }

      loadedHistoryCountRef.current += olderMessages.length;
      hasMoreRef.current = olderMessages.length === PAGE_SIZE;
      setHasMore(hasMoreRef.current);
      pendingScrollRef.current = { previousHeight, previousTop };
      setMessages((current) => {
        const byId = new Map(olderMessages.map((message) => [message.id, message]));
        current.forEach((message) => byId.set(message.id, message));
        return [...byId.values()].sort(compareMessages);
      });
      setError("");
    } catch (err) {
      setError(err.message || "Could not load older group messages.");
    } finally {
      loadingOlderRef.current = false;
      setLoadingOlder(false);
    }
  }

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
    if (!container) return;

    if (pendingScrollRef.current) {
      const { previousHeight, previousTop } = pendingScrollRef.current;
      container.scrollTop = previousTop + container.scrollHeight - previousHeight;
      pendingScrollRef.current = null;
    } else if (stickToBottomRef.current) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, loading]);

  function handleMessagesScroll() {
    const container = messagesRef.current;
    if (!container) return;

    stickToBottomRef.current =
      container.scrollHeight - container.scrollTop - container.clientHeight < 80;

    if (container.scrollTop < 50) loadOlderMessages();
  }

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
        onScroll={handleMessagesScroll}
        aria-label="Group messages"
      >
        {loadingOlder && (
          <p className={styles.status} role="status">Loading older messages…</p>
        )}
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
                  {[message.first_name, message.last_name].filter(Boolean).join(" ") || "Unknown user"}
                </span>
              )}
              <p>{message.content}</p>
            </div>
          );
        })}
      </div>

      {error && <p className={styles.error} role="alert">{error}</p>}
      <form className={styles.threadInput} onSubmit={handleSend}>
        <EmojiPicker onSelect={(emoji) => setInput((current) => current + emoji)} />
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
