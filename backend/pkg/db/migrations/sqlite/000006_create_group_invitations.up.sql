CREATE TABLE IF NOT EXISTS group_invitations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_id INTEGER NOT NULL,
    inviter_id INTEGER NOT NULL,
    invited_user_id INTEGER NOT NULL,
    status TEXT NOT NULL
        CHECK (status IN ('pending', 'accepted', 'refused')),
    created_at INTEGER NOT NULL,
    FOREIGN KEY (group_id) REFERENCES groups (id),
    FOREIGN KEY (inviter_id) REFERENCES users (id),
    FOREIGN KEY (invited_user_id) REFERENCES users (id)
);