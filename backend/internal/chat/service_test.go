package chat

import (
	"context"
	"database/sql"
	"errors"
	"testing"

	_ "github.com/mattn/go-sqlite3"
)

type chatTestUserChecker struct {
	following map[[2]int]bool
	public    bool
}

func (c chatTestUserChecker) IsFollowing(_ context.Context, followerID, followingID int) (bool, error) {
	return c.following[[2]int{followerID, followingID}], nil
}

func (c chatTestUserChecker) IsPublicProfile(_ context.Context, _ int) (bool, error) {
	return c.public, nil
}

func newChatTestService(t *testing.T, checker UserCHekcer) (*Service, *sql.DB) {
	t.Helper()

	db, err := sql.Open("sqlite3", ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	db.SetMaxOpenConns(1)
	if _, err := db.Exec(`
		CREATE TABLE messages (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			sender_id INTEGER NOT NULL,
			receiver_id INTEGER NOT NULL,
			content TEXT NOT NULL,
			is_read BOOLEAN NOT NULL DEFAULT 0,
			created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
		)`); err != nil {
		db.Close()
		t.Fatal(err)
	}
	t.Cleanup(func() { db.Close() })

	return NewService(NewRepo(db), checker, nil), db
}

func TestSendMsgRequiresFollowInEitherDirection(t *testing.T) {
	tests := []struct {
		name      string
		following map[[2]int]bool
	}{
		{name: "sender follows receiver", following: map[[2]int]bool{{1, 2}: true}},
		{name: "receiver follows sender", following: map[[2]int]bool{{2, 1}: true}},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			service, _ := newChatTestService(t, chatTestUserChecker{following: test.following})
			if _, err := service.SendMsg(context.Background(), 1, 2, "hello"); err != nil {
				t.Fatalf("expected message to be sent: %v", err)
			}
		})
	}
}

func TestSendMsgDoesNotAllowPublicProfileWithoutFollow(t *testing.T) {
	service, _ := newChatTestService(t, chatTestUserChecker{public: true})
	if _, err := service.SendMsg(context.Background(), 1, 2, "hello"); !errors.Is(err, ErrCantMsg) {
		t.Fatalf("expected ErrCantMsg, got %v", err)
	}
}

func TestGetConversationAfterBothUsersUnfollow(t *testing.T) {
	service, db := newChatTestService(t, chatTestUserChecker{})
	if _, err := db.Exec(`INSERT INTO messages (sender_id, receiver_id, content) VALUES (1, 2, 'old message')`); err != nil {
		t.Fatal(err)
	}

	messages, err := service.GetConversation(context.Background(), 1, 2, 20, 0)
	if err != nil {
		t.Fatalf("expected old conversation to remain readable: %v", err)
	}
	if len(messages) != 1 || messages[0].Content != "old message" {
		t.Fatalf("unexpected conversation history: %+v", messages)
	}
}

func TestGetConversationWithoutFollowOrHistoryIsDenied(t *testing.T) {
	service, _ := newChatTestService(t, chatTestUserChecker{})
	if _, err := service.GetConversation(context.Background(), 1, 2, 20, 0); !errors.Is(err, ErrCantMsg) {
		t.Fatalf("expected ErrCantMsg, got %v", err)
	}
}
