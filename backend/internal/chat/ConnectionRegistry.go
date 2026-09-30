package chat

import "sync"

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
	h.clients[userId]=client
}


func (h *Connetcion) Unregiste(userId int, client *Client){
	h.mu.Lock()
	defer h.mu.Unlock()
	
	if h.clients[userId]==client{
		delete(h.clients,userId)
	}
}