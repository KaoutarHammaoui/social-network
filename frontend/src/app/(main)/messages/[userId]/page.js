"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import ChatThread from "@/components/chat/chartThread";
import ConversationList from "@/components/chat/ConversationList";
import { useAuth } from "@/components/AuthProvider";
import styles from "@/components/chat/Chat.module.css";

export default function ConversationPage() {
  const { userId } = useParams();
  const { user, loading } = useAuth();
  const otherUserId = Number(userId);
  const isOwnConversation = Number(user?.id) === otherUserId;

  return (
    <main className={styles.chatPage}>
      <h1 className={styles.chatHeading}>
        <Link href="/messages">Messages</Link>
      </h1>
      <section className={styles.chatPanel}>
        <ConversationList selectedUserId={isOwnConversation ? null : otherUserId} />
      </section>
      <section className={styles.chatPanel} aria-label="Selected conversation">
        {loading ? (
          <p className={styles.status} role="status">Loading account…</p>
        ) : isOwnConversation ? (
          <div>
            <p className={styles.error} role="alert">
              U cannot talk 2 urself, IDIOT😒.
            </p>
            <Link href="/messages">Back to messages</Link>
          </div>
        ) : Number.isInteger(otherUserId) && otherUserId > 0 ? (
          <ChatThread otherUserId={otherUserId} />
        ) : (
          <p className={styles.error} role="alert">User not found.</p>
        )}
      </section>
    </main>
  );
}
