"use client";
import { useState, useEffect, useRef } from "react";
import { getConversation } from "@/lib/api/client/chat";
import { chatSocket } from "@/lib/api/client/websocket";
import { useAuth } from "@/components/AuthProvider";

export default function ChatThread({ otherUserId }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      setLoading(true);
      try {
        const response = await getConversation(otherUserId);
        if (!response.ok) {
          console.error("failed to load conversation");
          return;
        }
        const data = await response.json();
        if (!cancelled) {
          setMessages(data || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadHistory();

    return () => {
      cancelled = true;
    };
  }, [otherUserId]);

  useEffect(() => {
    function handleIncoming(msg) {
      const belongsToThisThread =
        (msg.sender_id === otherUserId && msg.receiver_id === user?.id) ||
        (msg.sender_id === user?.id && msg.receiver_id === otherUserId);

      if (!belongsToThisThread) return;

      setMessages((prev) => [...prev, msg]);
    }

    chatSocket.on("private", handleIncoming);

    return () => {
      chatSocket.off("private", handleIncoming);
    };
  }, [otherUserId, user?.id]);

  // AutoScroll 2 newest msgs
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSend(e) {
    e.preventDefault();
    const content = input.trim();
    if (!content) return;

    chatSocket.send({
      type: "private",
      receiver_id: otherUserId,
      content,
    });

    setInput("");
  }

  if (loading) {
    return <div className="chat-thread-loading">Loading conversation…</div>;
  }

  return (
    <div className="chat-thread">
      <div className="chat-thread-messages">
        {messages.length === 0 && (
          <p className="chat-thread-empty">No messages yet. Say hi!</p>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={
              msg.sender_id === user?.id
                ? "chat-message chat-message-own"
                : "chat-message chat-message-other"
            }
          >
            <p>{msg.content}</p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form className="chat-thread-input" onSubmit={handleSend}>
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
