"use client";

import { useState } from "react";
import styles from "./Chat.module.css";

const EMOJIS = [
  "😀", "😃", "😄", "😂", "🥰",
  "😍", "😎", "🤔", "😢", "😭",
  "😡", "👍", "👎", "👏", "🙌",
  "❤️", "💯", "🎉", "🔥", "🙏",
];

export default function EmojiPicker({ onSelect }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={styles.emojiPickerContainer}>
      <button
        type="button"
        className={styles.emojiToggle}
        aria-label="Open emoji picker"
        aria-expanded={isOpen}
        title="Add emoji"
        onClick={() => setIsOpen((open) => !open)}
      >
        +
      </button>
      {isOpen && (
        <div className={styles.emojiPicker} role="group" aria-label="Emojis">
          {EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className={styles.emojiOption}
              aria-label={emoji}
              onClick={() => {
                onSelect(emoji);
                setIsOpen(false);
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}