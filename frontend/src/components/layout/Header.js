"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "../AuthProvider";
import UserSearch from "../user/UserSearch";
import NotificationItem from "../NotificationItem";
import { chatSocket } from "@/lib/api/client/websocket";
import {
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  respondToNotification,
} from "@/lib/api/client/notifications";
import { handleUnauthorized } from "@/lib/utils/auth-events";

async function readResponse(response) {
  if (!response.ok) {
    handleUnauthorized()
    return
  }
  return response.status === 204 ? null : response.json();
}

export default function Header() {
  const { user, logout } = useAuth();
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationState, setNotificationState] = useState({
    userId: null,
    items: [],
  });
  const [unreadState, setUnreadState] = useState({ userId: null, count: 0 });
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationBusy, setNotificationBusy] = useState(false);
  const [busyNotificationId, setBusyNotificationId] = useState(null);
  const [notificationError, setNotificationError] = useState("");
  const notificationRef = useRef(null);
  const notifications =
    notificationState.userId === user?.id ? notificationState.items : [];
  const unreadCount = unreadState.userId === user?.id ? unreadState.count : 0;

  useEffect(() => {
    if (!user) return undefined;

    const handleNotification = (event) => {
      const notification = event.notification;
      if (!notification || notification.user_id !== user.id) return;

      setUnreadState((current) => ({
        userId: user.id,
        count: (current.userId === user.id ? current.count : 0) + 1,
      }));
      if (notificationOpen) {
        setNotificationState((current) => {
          const items = current.userId === user.id ? current.items : [];
          if (items.some((item) => item.id === notification.id)) return current;
          return { userId: user.id, items: [notification, ...items]?.slice(0, 5) };
        });
      }
    };

    chatSocket.on("notification", handleNotification);
    return () => chatSocket.off("notification", handleNotification);
  }, [user, notificationOpen]);

  const refreshUnreadCount = useCallback(async () => {
    if (!user) return;
    const response = await getUnreadNotificationCount();
    const data = await readResponse(response);
    if (!data || !Number.isInteger(data.unread_count)) {
      throw new Error("The unread notification count response was invalid.");
    }
    setUnreadState({ userId: user.id, count: data.unread_count });
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;

    const handleNotificationDeleted = (event) => {
      if (event.user_id !== user.id) return;
      setNotificationState((current) => ({
        userId: user.id,
        items: (current.userId === user.id ? current.items : []).filter(
          (item) =>
            item.type !== event.notification_type ||
            item.reference_id !== event.reference_id,
        ),
      }));
      refreshUnreadCount().catch((error) => {
        console.error("Unable to refresh notification count:", error);
      });
    };

    chatSocket.on("notification_deleted", handleNotificationDeleted);
    return () => chatSocket.off("notification_deleted", handleNotificationDeleted);
  }, [user, refreshUnreadCount]);

  const loadNotifications = useCallback(async () => {
    setNotificationLoading(true);
    setNotificationError("");
    try {
      const [listResponse, countResponse] = await Promise.all([
        getNotifications(5, 0),
        getUnreadNotificationCount(),
      ]);
      const [list, count] = await Promise.all([
        readResponse(listResponse),
        readResponse(countResponse),
      ]);
      if (!Array.isArray(list) || !Number.isInteger(count?.unread_count)) {
        throw new Error("The notification response was invalid.");
      }
      setNotificationState({ userId: user.id, items: list });
      setUnreadState({ userId: user.id, count: count.unread_count });
    } catch (error) {
      setNotificationError(error.message || "Unable to load notifications.");
    } finally {
      setNotificationLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;

    let active = true;
    const refresh = async () => {
      try {
        const response = await getUnreadNotificationCount();
        const data = await readResponse(response);
        if (!Number.isInteger(data?.unread_count)) {
          throw new Error("The unread notification count response was invalid.");
        }
        if (active) setUnreadState({ userId: user.id, count: data.unread_count });
      } catch (error) {
        if (active) console.error("Unable to refresh notification count:", error);
      }
    };
    refresh();
    const interval = window.setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);

    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, [user]);

  useEffect(() => {
    if (!notificationOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!notificationRef.current?.contains(event.target)) {
        setNotificationOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setNotificationOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [notificationOpen]);

  async function handleToggleNotifications() {
    const opening = !notificationOpen;
    setNotificationOpen(opening);
    if (opening) await loadNotifications();
  }

  async function handleMarkRead(notificationId) {
    setBusyNotificationId(notificationId);
    setNotificationError("");
    try {
      const response = await markNotificationAsRead(notificationId);
      await readResponse(response);
      setNotificationState((current) => ({
        userId: user.id,
        items: (current.userId === user.id ? current.items : []).map((item) =>
          item.id === notificationId ? { ...item, is_read: true } : item,
        ),
      }));
      await refreshUnreadCount();
    } catch (error) {
      setNotificationError(error.message || "Unable to update notification.");
    } finally {
      setBusyNotificationId(null);
    }
  }

  async function handleRequestAction(notification, action) {
    setBusyNotificationId(notification.id);
    setNotificationError("");
    try {
      const response = await respondToNotification(notification, action);
      await readResponse(response);
      if (action === "accept" && notification.type === "follow_request") {
        window.dispatchEvent(new Event("conversations:refresh"));
      }
      setNotificationState((current) => ({
        userId: user.id,
        items: (current.userId === user.id ? current.items : []).map((item) =>
          item.id === notification.id
            ? { ...item, action_status: "handled" }
            : item,
        ),
      }));

      const readResponseResult = await markNotificationAsRead(notification.id);
      await readResponse(readResponseResult);
      setNotificationState((current) => ({
        userId: user.id,
        items: (current.userId === user.id ? current.items : []).map((item) =>
          item.id === notification.id ? { ...item, is_read: true } : item,
        ),
      }));
      await refreshUnreadCount();
    } catch (error) {
      setNotificationError(error.message || "Unable to respond to this request.");
    } finally {
      setBusyNotificationId(null);
    }
  }

  async function handleMarkAllRead() {
    setNotificationBusy(true);
    setNotificationError("");
    try {
      const response = await markAllNotificationsAsRead();
      await readResponse(response);
      setNotificationState((current) => ({
        userId: user.id,
        items: (current.userId === user.id ? current.items : []).map((item) => ({
          ...item,
          is_read: true,
        })),
      }));
      setUnreadState({ userId: user.id, count: 0 });
    } catch (error) {
      setNotificationError(error.message || "Unable to update notifications.");
    } finally {
      setNotificationBusy(false);
    }
  }

  if (!user) {
    return null;
  }
  let avatar = user.avatar ?
    (<img src={`http://${window.location.hostname}:8080${user.avatar.replaceAll("\\", "/")}`} alt={`Avatar de ${user.first_name}`} className="user-avatar-img" />)
    : (<svg className="user-avatar-img" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>)
  let userName = user.nickname ? user.nickname : `${user.first_name} ${user.last_name}`

  return (
    <header className="app-header">
      <Link href="/">
        <div className="header-brand">
          <div className="brand-logo-wrapper">
            <div className="brand-logo-icon">S</div>
          </div>
          <div className="brand-text">
            <span className="brand-title">
              Social<span className="brand-highlight">Network</span>
            </span>
          </div>
        </div>
      </Link>

      <UserSearch/>

      <div className="header-actions">
        <div className="notification-control" ref={notificationRef}>
          <button
            className="icon-btn notification-btn"
            title="Notifications"
            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
            aria-expanded={notificationOpen}
            aria-controls="notification-popover"
            onClick={handleToggleNotifications}
            type="button"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
            {unreadCount > 0 && (
              <span className="notification-badge" aria-hidden="true">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>
          {notificationOpen && (
            <section
              className="notification-popover"
              id="notification-popover"
              aria-label="Recent notifications"
              aria-busy={notificationLoading}
            >
              <div className="notification-popover-header">
                <h2>Notifications</h2>
                {unreadCount > 0 && (
                  <button
                    className="notification-text-action"
                    type="button"
                    disabled={notificationBusy}
                    onClick={handleMarkAllRead}
                  >
                    Mark all read
                  </button>
                )}
              </div>
              {notificationError && (
                <p className="notification-error" role="alert">{notificationError}</p>
              )}
              {notificationLoading ? (
                <p className="notification-feedback" role="status">Loading notifications…</p>
              ) : notifications.length === 0 ? (
                <p className="notification-feedback">You’re all caught up.</p>
              ) : (
                <div className="notification-preview-list">
                  {notifications.map((notification) => (
                    <NotificationItem
                      key={notification.id}
                      notification={notification}
                      compact
                      busy={busyNotificationId === notification.id}
                      onMarkRead={handleMarkRead}
                      onAction={handleRequestAction}
                    />
                  ))}
                </div>
              )}
              <Link
                className="notification-view-all"
                href="/notifications"
                onClick={() => setNotificationOpen(false)}
              >
                View all notifications
              </Link>
            </section>
          )}
        </div>

        <div className="header-divider"></div>

        <Link href={`/profile/${user.id}`}>
          <div className="user-profile">
            <div className="user-avatar-wrapper">
              {avatar}
              <span className="online-indicator" title="En ligne"></span>
            </div>
              <div className="user-info">
                <span className="user-name">{userName}</span>
              </div>
          </div>
        </Link>

        <button className="logout-btn" onClick={() => {logout() }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </div>
    </header>
  );
}