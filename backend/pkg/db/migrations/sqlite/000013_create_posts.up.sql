CREATE TABLE posts (
    id INTEGER  PRIMARY KEY AUTOINCREMENT,
    userId INTEGER ,
    title varchar(150) NOT NULL,
    content TEXT NOT NULL,
    image TEXT ,
    state TEXT NOT NULL DEFAULT 0  CHECK (state IN (2, 0, 1)),
    created_At TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE 
);

-- 0 => Public , 1 => Almost private ,  2 => private 