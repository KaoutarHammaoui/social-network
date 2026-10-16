package chat

import (
	"context"
	"encoding/json"
	"errors"
	"log"
	"time"

	"github.com/gorilla/websocket"
)

type Client struct {
	userId  int
	conn    *websocket.Conn
	send    chan []byte
	hub     *Connetcion
	service *Service
}

func (c *Client) closeForSessionRevocation() error {
	err := c.conn.WriteControl(
		websocket.CloseMessage,
		websocket.FormatCloseMessage(websocket.ClosePolicyViolation, "session invalidated"),
		time.Now().Add(time.Second),
	)
	_ = c.conn.Close()
	return err
}

type incomingMsg struct {
	Type       string `json:"type"`
	ReceiverId int    `json:"receiver_id"`
	Content    string `json:"content"`
	GroupId    int64  `json:"group_id,omitempty"`
}

type outgoingPrivateMsg struct {
	Type    string   `json:"type"`
	Message *Message `json:"message"`
}

type outgoingGroupMsg struct {
	Type    string    `json:"type"`
	Message *GroupMsg `json:"message"`
}

type outgoingPrivateError struct {
	Type    string `json:"type"`
	Message string `json:"message"`
}

type presenceSnapshot struct {
	Type  string `json:"type"`
	Users []int  `json:"users"`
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

func (c *Client) sendPrivateError(err error) {
	message := "Your message could not be sent. Please try again."
	if errors.Is(err, ErrCantMsg) {
		message = "One f u must follow the other to start/continue a conversation :)"
	}

	payload, marshalErr := json.Marshal(outgoingPrivateError{
		Type:    "private_error",
		Message: message,
	})
	if marshalErr != nil {
		log.Printf("failed to encode private message error: %v", marshalErr)
		return
	}
	select {
	case c.send <- payload:
	default:
		log.Printf("could not queue private message error for user %d", c.userId)
	}
}

func (c *Client) ReadFromWs() {
	defer func() {
		wentOffline := c.hub.Unregiste(c.userId, c)
		c.conn.Close()
		if wentOffline {
			c.hub.Broadcast(marshalPresence(c.userId, false))
		}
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
		typeMsg := parsed.Type
		if typeMsg == "presence_request" {
			snapshot, err := json.Marshal(presenceSnapshot{
				Type:  "presence_snapshot",
				Users: c.hub.OnlineUserIDs(),
			})
			if err != nil {
				log.Printf("failed to encode presence snapshot: %v", err)
				continue
			}
			select {
			case c.send <- snapshot:
			default:
				log.Printf("could not queue presence snapshot for user %d", c.userId)
			}
		} else if typeMsg == "private" {
			savedMsg, SavedMSgErr := c.service.SendMsg(context.Background(), c.userId, parsed.ReceiverId, parsed.Content)
			if SavedMSgErr != nil {
				log.Println("error in sending msg", SavedMSgErr)
				c.sendPrivateError(SavedMSgErr)
				continue
			}
			envelope := outgoingPrivateMsg{Type: "private", Message: savedMsg}
			pl, plErr := json.Marshal(envelope)
			if plErr != nil {
				continue
			}
			c.hub.SendToUser(parsed.ReceiverId, pl)
			c.hub.SendToUser(c.userId, pl)
		} else if typeMsg == "group" {
			grpMsg, err := c.service.SendGroupMsg(context.Background(), parsed.GroupId, c.userId, parsed.Content)
			if err != nil {
				log.Println("error in sending msg", err)
				continue
			}
			envelope := outgoingGroupMsg{Type: "group", Message: grpMsg}
			pl, plErr := json.Marshal(envelope)
			if plErr != nil {
				log.Println("error encoding group message", plErr)
				continue
			}
			memberIDs, err := c.service.groupCheck.ListMemberIDs(context.Background(), parsed.GroupId)
			if err != nil {
				log.Println("error listing group members", err)
				continue
			}
			c.hub.SendToGroup(memberIDs, pl)
		} else {
			log.Println("no type ws defined")
			continue
		}

	}
}
