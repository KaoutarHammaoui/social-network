"use client";
import { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import {
  getConversation,
  markConversationAsRead,
} from "@/lib/api/client/chat";
import { getProfile } from "@/lib/api/client/users";
import { chatSocket } from "@/lib/api/client/websocket";
import { useAuth } from "@/components/AuthProvider";
import EmojiPicker from "@/components/chat/EmojiPicker";
import styles from "./Chat.module.css";

const PAGE_SIZE = 20;

export default function ChatThread({ otherUserId }) {
  const { user } = useAuth();
  const [profileState, setProfileState] = useState({
    userId: null,
    profile: null,
    error: "",
  });
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [input, setInput] = useState("");
  const [chatError, setChatError] = useState("");
  const messagesRef = useRef(null);
  const pendingMessageRef = useRef("");
  const loadedHistoryCountRef = useRef(0);
  const hasMoreRef = useRef(false);
  const loadingOlderRef = useRef(false);
  const pendingScrollRef = useRef(null);
  const stickToBottomRef = useRef(true);
  const otherUser =
    profileState.userId === otherUserId ? profileState.profile : null;
  const profileResolved = profileState.userId === otherUserId;
  const profileError = profileResolved ? profileState.error : "";

  useEffect(() => {
    let active = true;

    async function loadOtherUser() {
      try {
        const response = await getProfile(otherUserId);
        if (!response.ok) {
          if (active) {
            setProfileState({
              userId: otherUserId,
              profile: null,
              error:
                response.status === 404
                  ? "User not found."
                  : "Could not load user profile.",
            });
          }
          return;
        }
        const data = await response.json();
        if (active) {
          setProfileState({
            userId: otherUserId,
            profile: data.profile ?? data,
            error: "",
          });
        }
      } catch (err) {
        if (active) {
          setProfileState({
            userId: otherUserId,
            profile: null,
            error: "Could not load user profile.",
          });
        }
      }
    }

    loadOtherUser();
    return () => {
      active = false;
    };
  }, [otherUserId]);

  const markThreadAsRead = useCallback(async () => {
    try {
      const response = await markConversationAsRead(otherUserId);
      if (!response.ok) {
        throw new Error("Could not mark conversation as read.");
      }
      window.dispatchEvent(new Event("messages:read"));
    } catch (err) {
      console.error(err);
    }
  }, [otherUserId]);

  useEffect(() => {
    if (!profileResolved || profileError) return undefined;

    let cancelled = false;

    async function loadHistory(reset = false) {
      if (reset) {
        setLoading(true);
        setMessages([]);
        setHasMore(false);
        hasMoreRef.current = false;
        loadedHistoryCountRef.current = 0;
        stickToBottomRef.current = true;
      }
      try {
        const response = await getConversation(otherUserId, PAGE_SIZE, 0);
        if (!response.ok) {
          throw new Error("Could not load conversation.");
        }
        const data = await response.json();
        if (!cancelled) {
          const history = data || [];
          loadedHistoryCountRef.current = history.length;
          hasMoreRef.current = history.length === PAGE_SIZE;
          setHasMore(hasMoreRef.current);
          setMessages((current) => {
            const byId = new Map(history.map((message) => [message.id, message]));
            current.forEach((message) => byId.set(message.id, message));
            return [...byId.values()].sort(
              (a, b) =>
                new Date(a.created_at) - new Date(b.created_at) || a.id - b.id,
            );
          });
          await markThreadAsRead();
        }
      } catch (err) {
        if (!cancelled) console.error(err);
      } finally {
        if (reset && !cancelled) setLoading(false);
      }
    }

    const handleSocketConnected = () => {
      setChatError("");
      loadHistory();
    };
    chatSocket.on("connected", handleSocketConnected);
    loadHistory(true);

    return () => {
      cancelled = true;
      chatSocket.off("connected", handleSocketConnected);
    };
  }, [markThreadAsRead, otherUserId, profileError, profileResolved]);

  async function loadOlderMessages() {
    if (
      loadingOlderRef.current ||
      !hasMoreRef.current ||
      !messagesRef.current
    ) {
      return;
    }
    loadingOlderRef.current = true;
    const container = messagesRef.current;
    const previousHeight = container.scrollHeight;
    const previousTop = container.scrollTop;

    try {
      const response = await getConversation(
        otherUserId,
        PAGE_SIZE,
        loadedHistoryCountRef.current,
      );
      if (!response.ok) {
        throw new Error("Could not load older messages.");
      }

      const olderMessages = await response.json();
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
        return [...byId.values()].sort(
          (a, b) =>
            new Date(a.created_at) - new Date(b.created_at) || a.id - b.id,
        );
      });
    } catch (err) {
      console.error(err);
    } finally {
      loadingOlderRef.current = false;
    }
  }

  useEffect(() => {
    function handlePrivateError(event) {
      setChatError(
        event.message || "Your message could not be sent. Please try again.",
      );
      setInput((current) => current || pendingMessageRef.current);
      pendingMessageRef.current = "";
    }

    chatSocket.on("private_error", handlePrivateError);
    return () => chatSocket.off("private_error", handlePrivateError);
  }, []);

  useEffect(() => {
    function handleIncoming(event) {
      const msg = event.message ?? event;
      const belongsToThisThread =
        (Number(msg.sender_id) === Number(otherUserId) &&
          Number(msg.receiver_id) === Number(user?.id)) ||
        (Number(msg.sender_id) === Number(user?.id) &&
          Number(msg.receiver_id) === Number(otherUserId));

      if (!belongsToThisThread) return;

      if (
        Number(msg.sender_id) === Number(user?.id) &&
        msg.content === pendingMessageRef.current
      ) {
        pendingMessageRef.current = "";
      }

      if (Number(msg.sender_id) === Number(otherUserId)) {
        markThreadAsRead();
      }

      setMessages((prev) => {
        if (prev.some((message) => message.id === msg.id)) return prev;
        return [...prev, msg];
      });
    }

    chatSocket.on("private", handleIncoming);

    return () => {
      chatSocket.off("private", handleIncoming);
    };
  }, [markThreadAsRead, otherUserId, user?.id]);

  useLayoutEffect(() => {
    const container = messagesRef.current;
    if (!container) return;

    if (pendingScrollRef.current) {
      const { previousHeight, previousTop } = pendingScrollRef.current;
      container.scrollTop =
        previousTop + container.scrollHeight - previousHeight;
      pendingScrollRef.current = null;
    } else if (stickToBottomRef.current) {
      container.scrollTop = container.scrollHeight;
    }
  }, [loading, messages]);

  function handleMessagesScroll() {
    const container = messagesRef.current;
    if (!container) return;

    stickToBottomRef.current =
      container.scrollHeight - container.scrollTop - container.clientHeight <
      80;

    if (container.scrollTop < 50) {
      loadOlderMessages();
    }
  }

  function handleSend(e) {
    e.preventDefault();
    const content = input.trim();
    if (!content) return;

    const sent = chatSocket.send({
      type: "private",
      receiver_id: otherUserId,
      content,
    });

    if (!sent) {
      setChatError("Chat is not connected. Your message was not sent.");
      return;
    }
    pendingMessageRef.current = content;
    setChatError("");
    setInput("");
  }

  if (profileError) {
    return <p className={styles.error} role="alert">{profileError}</p>;
  }

  if (loading) {
    return <div className={styles.status}>Loading conversation…</div>;
  }

  const otherUserName = [otherUser?.first_name, otherUser?.last_name]
    .filter(Boolean)
    .join(" ") || otherUser?.nickname || `User ${otherUserId}`;

  return (
    <div className={styles.chatThread}>
      <header className={styles.threadHeader}>
        <h2>{otherUserName}</h2>
        {otherUser?.nickname && <span>@{otherUser.nickname}</span>}
      </header>
      <div
        ref={messagesRef}
        className={styles.chatMessages}
        onScroll={handleMessagesScroll}
        aria-label="Messages"
      >
        {messages.length === 0 && (
          <p className={styles.status}>No messages yet. Say hi!</p>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={
              msg.sender_id === user?.id
                ? `${styles.message} ${styles.messageOwn}`
                : `${styles.message} ${styles.messageOther}`
            }
          >
            <p>{msg.content}</p>
          </div>
        ))}
      </div>

      {chatError && <p className={styles.error} role="alert">{chatError}</p>}
      <form className={styles.threadInput} onSubmit={handleSend}>
        <EmojiPicker onSelect={(emoji) => setInput((current) => current + emoji)} />
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}
