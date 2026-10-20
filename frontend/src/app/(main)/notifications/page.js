"use client";

import { useCallback, useEffect, useState } from "react";
import NotificationItem from "@/components/NotificationItem";
import { chatSocket } from "@/lib/api/client/websocket";
import {
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  respondToNotification,
} from "@/lib/api/client/notifications";
import { handleUnauthorized } from "@/lib/utils/auth-events";

const PAGE_SIZE = 20;

async function readResponse(response) {
  if (!response.ok) {
     handleUnauthorized()
      return
  }
  return response.status === 204 ? null : response.json();
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [busyNotificationId, setBusyNotificationId] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");

  const refreshUnreadCount = useCallback(async () => {
    const response = await getUnreadNotificationCount();
    const data = await readResponse(response);
    if (!Number.isInteger(data?.unread_count)) {
      throw new Error("The unread notification count response was invalid.");
    }
    setUnreadCount(data.unread_count);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      setLoading(true);
      setError("");
      try {
        const [listResponse, countResponse] = await Promise.all([
          getNotifications(PAGE_SIZE, 0),
          getUnreadNotificationCount(),
        ]);
        const [list, count] = await Promise.all([
          readResponse(listResponse),
          readResponse(countResponse),
        ]);
        if (!Array.isArray(list) || !Number.isInteger(count?.unread_count)) {
          throw new Error("The notification response was invalid.");
        }
        if (active) {
          setNotifications(list);
          setUnreadCount(count.unread_count);
          setHasMore(list.length === PAGE_SIZE);
        }
      } catch (loadError) {
        if (active) setError(loadError.message || "Unable to load notifications.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleNotificationDeleted = (event) => {
      setNotifications((current) =>
        current.filter(
          (item) =>
            item.type !== event.notification_type ||
            item.reference_id !== event.reference_id,
        ),
      );
      refreshUnreadCount().catch((countError) => {
        console.error("Unable to refresh notification count:", countError);
      });
    };

    chatSocket.on("notification_deleted", handleNotificationDeleted);
    return () => chatSocket.off("notification_deleted", handleNotificationDeleted);
  }, [refreshUnreadCount]);

  async function handleLoadMore() {
    setLoadingMore(true);
    setError("");
    try {
      const response = await getNotifications(PAGE_SIZE, notifications.length);
      const nextPage = await readResponse(response);
      if (!Array.isArray(nextPage)) {
        throw new Error("The notification response was invalid.");
      }
      setNotifications((current) => [...current, ...nextPage]);
      setHasMore(nextPage.length === PAGE_SIZE);
    } catch (loadError) {
      setError(loadError.message || "Unable to load more notifications.");
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleMarkRead(notificationId) {
    setBusyNotificationId(notificationId);
    setError("");
    try {
      const response = await markNotificationAsRead(notificationId);
      await readResponse(response);
      setNotifications((current) =>
        current.map((item) =>
          item.id === notificationId ? { ...item, is_read: true } : item,
        ),
      );
      await refreshUnreadCount();
    } catch (actionError) {
      setError(actionError.message || "Unable to mark notification as read.");
    } finally {
      setBusyNotificationId(null);
    }
  }

  async function handleRequestAction(notification, action) {
    setBusyNotificationId(notification.id);
    setError("");
    try {
      const response = await respondToNotification(notification, action);
      await readResponse(response);
      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id
            ? { ...item, action_status: "handled" }
            : item,
        ),
      );

      const readResponseResult = await markNotificationAsRead(notification.id);
      await readResponse(readResponseResult);
      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id ? { ...item, is_read: true } : item,
        ),
      );
      await refreshUnreadCount();
    } catch (actionError) {
      setError(actionError.message || "Unable to respond to this request.");
    } finally {
      setBusyNotificationId(null);
    }
  }

  async function handleMarkAllRead() {
    setMarkingAll(true);
    setError("");
    try {
      const response = await markAllNotificationsAsRead();
      await readResponse(response);
      setNotifications((current) =>
        current.map((item) => ({ ...item, is_read: true })),
      );
      setUnreadCount(0);
    } catch (actionError) {
      setError(actionError.message || "Unable to mark notifications as read.");
    } finally {
      setMarkingAll(false);
    }
  }

  return (
    <main className="notifications-page">
      <header className="notifications-page-header">
        <div>
          <p className="notifications-eyebrow">YOUR ACTIVITY</p>
          <h1>Notifications</h1>
          <p className="notifications-subtitle">
            {unreadCount === 0
              ? "You’re all caught up."
              : `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            className="notifications-mark-all"
            type="button"
            disabled={markingAll}
            onClick={handleMarkAllRead}
          >
            {markingAll ? "Marking…" : "Mark all as read"}
          </button>
        )}
      </header>

      {error && <p className="notification-error" role="alert">{error}</p>}

      <section className="notifications-list" aria-label="Your notifications" aria-busy={loading || loadingMore}>
        {loading ? (
          <p className="notification-feedback" role="status">Loading notifications…</p>
        ) : notifications.length === 0 ? (
          <div className="notifications-empty">
            <span aria-hidden="true">♧</span>
            <h2>No notifications yet</h2>
            <p>When something needs your attention, you’ll see it here.</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              busy={busyNotificationId === notification.id}
              onMarkRead={handleMarkRead}
              onAction={handleRequestAction}
            />
          ))
        )}
      </section>

      {!loading && hasMore && (
        <button
          className="notifications-load-more"
          type="button"
          disabled={loadingMore}
          onClick={handleLoadMore}
        >
          {loadingMore ? "Loading…" : "Load more"}
        </button>
      )}
    </main>
  );
}