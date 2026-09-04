CREATE TABLE follow_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    sender_id INTEGER NOT NULL,
    receiver_id INTEGER NOT NULL,
    
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (sender_id) 
        REFERENCES users(id) 
        ON DELETE CASCADE,

    FOREIGN KEY (receiver_id)  
        REFERENCES users(id) 
        ON DELETE CASCADE,

    CHECK (sender_id != receiver_id),
    UNIQUE (sender_id, receiver_id)
);
