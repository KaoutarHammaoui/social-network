"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import ChatThread from "@/components/chat/chartThread";
import ConversationList from "@/components/chat/ConversationList";
import styles from "@/components/chat/Chat.module.css";

export default function ConversationPage() {
  const { userId } = useParams();
  const otherUserId = Number(userId);

  return (
    <main className={styles.chatPage}>
      <h1 className={styles.chatHeading}>
        <Link href="/messages">Messages</Link>
      </h1>
      <section className={styles.chatPanel}>
        <ConversationList selectedUserId={otherUserId} />
      </section>
      <section className={styles.chatPanel} aria-label="Selected conversation">
        {Number.isInteger(otherUserId) && otherUserId > 0 ? (
          <ChatThread otherUserId={otherUserId} />
        ) : (
          <p>Invalid conversation.</p>
        )}
      </section>
    </main>
  );
}
