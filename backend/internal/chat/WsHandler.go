package chat

import (
	"encoding/json"
	"log"
	"net/http"
	"social/internal/users"

	"github.com/gorilla/websocket"
)

type WS struct {
	cn      *Connetcion
	svc     *Service
	userSvc *users.Service
}

func NewWsHn(cn *Connetcion, svc *Service, userSvc *users.Service) *WS {
	return &WS{cn: cn, svc: svc, userSvc: userSvc}
}

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

func (h *WS) HandleWs(w http.ResponseWriter, r *http.Request) {
	cookie, errCookie := r.Cookie("session_id")

	if errCookie != nil {
		http.Error(w, "unauthorized", 401)
		return
	}

	UserID, validationSessionErr := h.userSvc.ValidateSession(r.Context(), cookie.Value)
	if validationSessionErr != nil {
		http.Error(w, "error in getting user id", 401)
		return
	}

	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println(err)
		return
	}

	client := &Client{userId: UserID, conn: conn, send: make(chan []byte, 256), hub: h.cn, service: h.svc}
	becameOnline := h.cn.Register(UserID, client)
	go client.writeWS()
	go client.ReadFromWs()
	if becameOnline {
		h.cn.Broadcast(marshalPresence(UserID, true))
	}
}

func marshalPresence(userID int, online bool) []byte {
	message, err := json.Marshal(map[string]any{
		"type":      "presence",
		"user_id":   userID,
		"is_online": online,
	})
	if err != nil {
		log.Printf("failed to encode presence update: %v", err)
		return nil
	}
	return message
}
