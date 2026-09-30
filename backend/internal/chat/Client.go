package chat

import (
	"context"
	"encoding/json"
	"log"

	"github.com/gorilla/websocket"
)

type Client struct {
	userId  int
	conn    *websocket.Conn
	send    chan []byte
	hub     *Connetcion
	service *Service
}

type incomingMsg struct {
	ReceiverId int    `json:"receiver_id"`
	Content    string `json:"content"`
}

func (c *Client) writeWS() {
	defer c.conn.Close()

	for msg := range c.send {
		err := c.conn.WriteMessage(websocket.TextMessage, msg)
		if err != nil {
			return
		}
	}
}

func (c *Client) ReadFromWs() {
	defer func() {
		c.hub.Unregiste(c.userId, c)
		c.conn.Close()
	}()

	for {
		_, msg, err := c.conn.ReadMessage()
		if err != nil {
			return
		}
		parsed := incomingMsg{}
		parsingErr := json.Unmarshal(msg, &parsed)
		if parsingErr != nil {
			continue
		}

		savedMsg, SavedMSgErr := c.service.SendMsg(context.Background(), c.userId, parsed.ReceiverId, parsed.Content)
		if SavedMSgErr != nil {
			log.Println("error in sending msg", SavedMSgErr)
			continue
		}

		pl, plErr := json.Marshal(savedMsg)
		if plErr != nil {
			continue
		}
		c.hub.SendToUser(parsed.ReceiverId, pl)
	}
}
