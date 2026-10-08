package posts

import (
	"context"
	"database/sql"
	"reflect"
	"testing"

	_ "github.com/mattn/go-sqlite3"
)

func TestGetPostsAccountRespectsProfileAndPostVisibility(t *testing.T) {
	db, err := sql.Open("sqlite3", ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	db.SetMaxOpenConns(1)

	for _, statement := range []string{
		`CREATE TABLE users (
			id INTEGER PRIMARY KEY,
			nickname TEXT,
			first_name TEXT,
			last_name TEXT,
			avatar_path TEXT,
			is_public BOOLEAN NOT NULL
		)`,
		`CREATE TABLE posts (
			id INTEGER PRIMARY KEY,
			userId INTEGER,
			title TEXT,
			content TEXT,
			image TEXT,
			state TEXT,
			createdAt TIMESTAMP
		)`,
		`CREATE TABLE follows (follower_id INTEGER, following_id INTEGER)`,
		`CREATE TABLE post_allowed_users (postId INTEGER, userId INTEGER)`,
	} {
		if _, err := db.Exec(statement); err != nil {
			t.Fatal(err)
		}
	}

	for _, user := range []struct {
		id       int
		isPublic bool
	}{
		{1, true},  // public account owner
		{2, true},  // visitor who does not follow
		{3, true},  // follower
		{4, true},  // explicitly allowed visitor
		{5, false}, // private account owner
		{6, true},  // visitor who does not follow private account
		{7, true},  // follower of private account
	} {
		if _, err := db.Exec(
			`INSERT INTO users (id, nickname, first_name, last_name, avatar_path, is_public) VALUES (?, ?, 'First', 'Last', '', ?)`,
			user.id, "user", user.isPublic,
		); err != nil {
			t.Fatal(err)
		}
	}

	for _, follow := range [][2]int{{3, 1}, {7, 5}} {
		if _, err := db.Exec(`INSERT INTO follows (follower_id, following_id) VALUES (?, ?)`, follow[0], follow[1]); err != nil {
			t.Fatal(err)
		}
	}

	for _, post := range []struct {
		id, ownerID, state int
	}{
		{1, 1, 0},
		{2, 1, 1},
		{3, 1, 2},
		{4, 5, 0},
		{5, 5, 1},
		{6, 5, 2},
	} {
		if _, err := db.Exec(
			`INSERT INTO posts (id, userId, title, content, image, state, createdAt) VALUES (?, ?, 'title', 'content', '', ?, ?)`,
			post.id, post.ownerID, post.state, "2026-01-01 00:00:00",
		); err != nil {
			t.Fatal(err)
		}
	}

	for _, allowed := range [][2]int{{3, 4}, {6, 6}, {6, 7}} {
		if _, err := db.Exec(`INSERT INTO post_allowed_users (postId, userId) VALUES (?, ?)`, allowed[0], allowed[1]); err != nil {
			t.Fatal(err)
		}
	}

	repo := NewPostRepository(db)
	tests := []struct {
		name      string
		accountID int
		viewerID  int
		wantIDs   []int
	}{
		{"public visitor", 1, 2, []int{1}},
		{"public account follower", 1, 3, []int{2, 1}},
		{"public account allowed visitor", 1, 4, []int{3, 1}},
		{"private account non-follower sees public and selected posts", 5, 6, []int{6, 4}},
		{"private account follower", 5, 7, []int{6, 5, 4}},
		{"private account owner", 5, 5, []int{6, 5, 4}},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			posts, err := repo.GetPostsAccount(context.Background(), test.accountID, test.viewerID, 20, "", 0)
			if err != nil {
				t.Fatal(err)
			}
			gotIDs := make([]int, len(posts))
			for i, post := range posts {
				gotIDs[i] = post.Id
			}
			if !reflect.DeepEqual(gotIDs, test.wantIDs) {
				t.Fatalf("visible post IDs = %v, want %v", gotIDs, test.wantIDs)
			}
		})
	}
}
