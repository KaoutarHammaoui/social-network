"use client";

const notificationContent = {
  follow_request: {
    title: "Follow request",
    description: "Someone requested to follow you.",
    icon: "↗",
  },
  new_follower: {
    title: "New follower",
    description: "Someone started following you.",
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
  onAction,
  compact = false,
  busy = false,
}) {
  const content = notificationContent[notification.type] ?? {
    title: "Notification",
    description: "You have a new notification.",
    icon: "•",
  };
  const actorName = notification.actor_name?.trim();
  const groupName = notification.group_name?.trim();
  let description = content.description;

  if ((notification.type === "follow_request" || notification.type === "new_follower") && actorName) {
    description = `${actorName} requested to follow you.`;
    if (notification.type === "new_follower") {
      description = `${actorName} started following you.`;
    }
  } else if (notification.type === "group_invitation") {
    description = `${actorName || "Someone"} invited you to join ${groupName || "a group"}.`;
  } else if (notification.type === "group_join_request") {
    description = `${actorName || "Someone"} wants to join ${groupName || "your group"}.`;
  }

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
        <p>{description}</p>
        <time dateTime={notification.created_at}>
          {formatNotificationDate(notification.created_at)}
        </time>
        {(onAction && notification.action_status === "pending") ||
        (onMarkRead && !notification.is_read) ? (
          <div className="notification-actions">
            {onAction && notification.action_status === "pending" && (
              <>
                <button
                  className="notification-action"
                  type="button"
                  disabled={busy}
                  onClick={() => onAction(notification, "accept")}
                >
                  Accept
                </button>
                <button
                  className="notification-action notification-action-decline"
                  type="button"
                  disabled={busy}
                  onClick={() => onAction(notification, "decline")}
                >
                  Decline
                </button>
              </>
            )}
            {onMarkRead && !notification.is_read && (
              <button
                className="notification-mark-read"
                type="button"
                disabled={busy}
                onClick={() => onMarkRead(notification.id)}
              >
                {busy ? "Working…" : "Mark as read"}
              </button>
            )}
          </div>
        ) : null}
      </div>
    </article>
  );
}
