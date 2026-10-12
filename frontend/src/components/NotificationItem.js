"use client";

const notificationContent = {
  follow_request: {
    title: "Follow request",
    description: "Someone requested to follow you.",
    icon: "↗",
  },
  group_invitation: {
    title: "Group invitation",
    description: "You have been invited to join a group.",
    icon: "◎",
  },
  group_join_request: {
    title: "Group join request",
    description: "Someone asked to join your group.",
    icon: "＋",
  },
  event: {
    title: "Group event",
    description: "A new event was created in one of your groups.",
    icon: "◷",
  },
};

function formatNotificationDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function NotificationItem({
  notification,
  onMarkRead,
  compact = false,
  busy = false,
}) {
  const content = notificationContent[notification.type] ?? {
    title: "Notification",
    description: "You have a new notification.",
    icon: "•",
  };

  return (
    <article
      className={`notification-item${notification.is_read ? "" : " is-unread"}${compact ? " is-compact" : ""}`}
    >
      <span className="notification-item-icon" aria-hidden="true">
        {content.icon}
      </span>
      <div className="notification-item-content">
        <div className="notification-item-heading">
          <h2>{content.title}</h2>
          {!notification.is_read && (
            <span className="notification-unread-label">New</span>
          )}
        </div>
        <p>{content.description}</p>
        <time dateTime={notification.created_at}>
          {formatNotificationDate(notification.created_at)}
        </time>
        {onMarkRead && !notification.is_read && (
          <button
            className="notification-mark-read"
            type="button"
            disabled={busy}
            onClick={() => onMarkRead(notification.id)}
          >
            {busy ? "Marking…" : "Mark as read"}
          </button>
        )}
      </div>
    </article>
  );
}
