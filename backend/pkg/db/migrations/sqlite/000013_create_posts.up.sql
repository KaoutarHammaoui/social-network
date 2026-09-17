CREATE TABLE posts (
    id INTEGER  PRIMARY KEY AUTOINCREMENT,
    userId INTEGER ,
    title varchar(150) NOT NULL,
    content TEXT NOT NULL,
    photo TEXT ,
    statePost TEXT NOT NULL DEFAULT 'public'  CHECK (state IN ('private', 'public')),
    created_At TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE 
);