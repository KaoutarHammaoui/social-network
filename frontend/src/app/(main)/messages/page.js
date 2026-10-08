import ConversationList from "@/components/chat/ConversationList";
import styles from "@/components/chat/Chat.module.css";

export default function MessagesPage() {
  return (
    <main className={styles.chatPage}>
      <h1 className={styles.chatHeading}>Messages</h1>
      <section className={styles.chatPanel}>
        <ConversationList />
      </section>
    </main>
  );
}
