package chat

import (
	"log"
	"sync"
)

type Connetcion struct {
	mu      sync.RWMutex
	clients map[int]map[*Client]struct{}
}

func NewCon() *Connetcion {
	return &Connetcion{clients: make(map[int]map[*Client]struct{})}
}

func (h *Connetcion) Register(userId int, client *Client) bool {
	h.mu.Lock()
	defer h.mu.Unlock()
	if h.clients[userId] == nil {
		h.clients[userId] = make(map[*Client]struct{})
	}
	wasOnline := len(h.clients[userId]) > 0
	h.clients[userId][client] = struct{}{}
	return !wasOnline
}

func (h *Connetcion) Unregiste(userId int, client *Client) bool {
	h.mu.Lock()
	defer h.mu.Unlock()

	if clients, ok := h.clients[userId]; ok {
		delete(clients, client)
		if len(clients) == 0 {
			delete(h.clients, userId)
			return true
		}
	}
	return false
}

func (h *Connetcion) OnlineUserIDs() []int {
	h.mu.RLock()
	defer h.mu.RUnlock()

	userIDs := make([]int, 0, len(h.clients))
	for userID := range h.clients {
		userIDs = append(userIDs, userID)
	}
	return userIDs
}

func (h *Connetcion) Broadcast(msg []byte) {
	h.mu.RLock()
	clients := make([]*Client, 0)
	for _, userClients := range h.clients {
		for client := range userClients {
			clients = append(clients, client)
		}
	}
	h.mu.RUnlock()

	for _, client := range clients {
		select {
		case client.send <- msg:
		default:
		}
	}
}

func (h *Connetcion) SendToUser(userId int, msg []byte) bool {
	h.mu.RLock()
	clients := make([]*Client, 0, len(h.clients[userId]))
	for client := range h.clients[userId] {
		clients = append(clients, client)
	}
	h.mu.RUnlock()

	sent := false
	for _, client := range clients {
		select {
		case client.send <- msg:
			sent = true
		default:
		}
	}
	return sent
}

func (h *Connetcion) CloseUserConnections(userID int) {
	h.mu.RLock()
	clients := make([]*Client, 0, len(h.clients[userID]))
	for client := range h.clients[userID] {
		clients = append(clients, client)
	}
	h.mu.RUnlock()

	for _, client := range clients {
		if err := client.closeForSessionRevocation(); err != nil {
			log.Printf("failed to close websocket for user %d: %v", userID, err)
		}
	}
}

func (h *Connetcion) ISOnline(userId int) bool {
	h.mu.RLock()
	defer h.mu.RUnlock()

	_, ok := h.clients[userId]
	return ok
}

func (h *Connetcion) SendToGroup(memberIDs []int, msg []byte) {
	for _, id := range memberIDs {
		h.SendToUser(id, msg)
	}
}
