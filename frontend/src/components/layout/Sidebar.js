"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../AuthProvider";
import { usePathname } from "next/navigation";
import { getRecentConversations } from "@/lib/api/client/chat";
import { chatSocket } from "@/lib/api/client/websocket";

export default function SideBar() {
  const pathname = usePathname();
  const user = useAuth()
  const [unreadState, setUnreadState] = useState({
    userId: null,
    hasUnread: false,
  });
  const unreadRequestSequence = useRef(0);
  const currentUserId = Number(user.user?.id);
  const hasUnreadMessages =
    unreadState.userId === currentUserId && unreadState.hasUnread;

  const refreshUnreadMessages = useCallback(async () => {
    if (!currentUserId) return;

    const sequence = ++unreadRequestSequence.current;
    try {
      const response = await getRecentConversations();
      if (!response.ok) {
        throw new Error("Could not load unread messages.");
      }
      const conversations = await response.json();
      if (!Array.isArray(conversations)) {
        throw new Error("The conversations response was invalid.");
      }
      if (sequence === unreadRequestSequence.current) {
        setUnreadState({
          userId: currentUserId,
          hasUnread: conversations.some(
            (conversation) => conversation.unread_count > 0,
          ),
        });
      }
    } catch (error) {
      if (sequence === unreadRequestSequence.current) {
        console.error("Unable to refresh unread messages:", error);
      }
    }
  }, [currentUserId]);

  useEffect(() => {
    if (!currentUserId) return undefined;
    let active = true;

    const handlePrivateMessage = (event) => {
      const message = event.message ?? event;
      if (Number(message.receiver_id) !== currentUserId) return;

      unreadRequestSequence.current += 1;
      setUnreadState({ userId: currentUserId, hasUnread: true });
    };

    chatSocket.on("private", handlePrivateMessage);
    chatSocket.on("connected", refreshUnreadMessages);
    window.addEventListener("messages:read", refreshUnreadMessages);
    Promise.resolve().then(() => {
      if (active) refreshUnreadMessages();
    });

    return () => {
      active = false;
      unreadRequestSequence.current += 1;
      chatSocket.off("private", handlePrivateMessage);
      chatSocket.off("connected", refreshUnreadMessages);
      window.removeEventListener("messages:read", refreshUnreadMessages);
    };
  }, [currentUserId, refreshUnreadMessages]);

  const menuItems = [
    { id: "home", label: "Home", href: "/", icon: (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>) },
    { id: "chat", label: "Chat", href: "/messages", icon: (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"> <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>) },
    { id: "groups", label: "Groups", href: "/groups", icon: (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /> </svg>) },
    { id: "profil", label: "Profil", href: `/profile/${user.user.id}`, icon: (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>) },
  ];

  return (
    <aside className="floating-dock-container">
      <nav className="dock-pill">
        {menuItems.map((item) => (
          <Link
            key={item.id}
            href={item.href} className={`dock-item ${pathname === item.href ||
              (item.id === "profil" && pathname.startsWith("/profile/"))
              ? "active"
              : ""
              }`}
            aria-label={
              item.id === "chat" && hasUnreadMessages
                ? "Chat, unread messages"
                : undefined
            }
          >
            <div className="dock-icon">{item.icon}</div>
            {item.id === "chat" && hasUnreadMessages && (
              <span
                className="dock-notification-dot"
                aria-hidden="true"
              />
            )}
            <span className="dock-tooltip">{item.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}