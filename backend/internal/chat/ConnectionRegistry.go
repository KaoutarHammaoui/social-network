package chat

import (
	"log"
	"sync"
)

type Connetcion struct {
	mu      sync.RWMutex
	clients map[int]*Client
}

func NewCon() *Connetcion {
	return &Connetcion{clients: make(map[int]*Client)}
}

func (h *Connetcion) Register(userId int, client *Client) {
	h.mu.Lock()
	defer h.mu.Unlock()
	h.clients[userId] = client
}

func (h *Connetcion) Unregiste(userId int, client *Client) {
	h.mu.Lock()
	defer h.mu.Unlock()

	if h.clients[userId] == client {
		delete(h.clients, userId)
	}
}

func (h *Connetcion) SendToUser(userId int, msg []byte) bool {
	h.mu.RLock()
	client, ok := h.clients[userId]
	h.mu.RUnlock()

	if !ok {
		return false
	}

	select {
	case client.send <- msg:
		return true
	default:
		return false
	}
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
