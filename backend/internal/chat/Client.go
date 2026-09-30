package chat

import "github.com/gorilla/websocket"

type Client struct {
	userId int
	conn   *websocket.Conn
	send chan []byte
	hub *Connetcion
}
