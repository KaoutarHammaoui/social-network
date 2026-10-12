package chat

import (
	"encoding/json"
	"net/http"
	"social/pkg/utils"
	"strconv"
	"strings"
)

type Handler struct {
	svc *Service
}

func NewHandler(svc *Service) *Handler {
	return &Handler{svc: svc}
}

type MsgStruct struct {
	ReceiverID int    `json:"receiver_id"`
	Content    string `json:"content"`
}

func (h *Handler) SendMessage(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusBadRequest)
		return
	}
	body := r.Body
	var Msg_Struct MsgStruct
	bodyDecoding := json.NewDecoder(body).Decode(&Msg_Struct)
	if bodyDecoding != nil {
		http.Error(w, "error in decoding body", http.StatusBadRequest)
		return
	}
	senderID := r.Context().Value(utils.UserIdContextKey).(int)

	if strings.TrimSpace(Msg_Struct.Content) == "" {
		http.Error(w, "content cannot be empty", http.StatusBadRequest)
		return
	}
	msg, err := h.svc.SendMsg(r.Context(), senderID, Msg_Struct.ReceiverID, Msg_Struct.Content)
	if err != nil {
		status, msg := ErrorNormalizer(err)
		http.Error(w, msg, status)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(201)
	json.NewEncoder(w).Encode(&msg)

}

func (h *Handler) GetConversation(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	senderId := r.Context().Value(utils.UserIdContextKey).(int)
	receiverID, reveiverIDerr := strconv.Atoi(r.PathValue("id"))

	if reveiverIDerr != nil {
		http.Error(w, "error in converting receiverID", http.StatusBadRequest)
		return
	}
	limit, errLim := strconv.Atoi(r.URL.Query().Get("limit"))
	offset, errOf := strconv.Atoi(r.URL.Query().Get("offset"))

	if errLim != nil || limit <= 0 {
		limit = 10
	}
	if errOf != nil || offset < 0 {
		offset = 0
	}

	conversation, errCnv := h.svc.GetConversation(r.Context(), senderId, receiverID, limit, offset)
	if errCnv != nil {
		status, msg := ErrorNormalizer(errCnv)
		http.Error(w, msg, status)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(200)
	json.NewEncoder(w).Encode(conversation)
}

func (h *Handler) GetRecentConversations(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	userID := r.Context().Value(utils.UserIdContextKey).(int)
	limit, errLimit := strconv.Atoi(r.URL.Query().Get("limit"))
	offset, errOffset := strconv.Atoi(r.URL.Query().Get("offset"))
	if errLimit != nil || limit <= 0 {
		limit = 20
	}
	if errOffset != nil || offset < 0 {
		offset = 0
	}

	conversations, err := h.svc.GetRecentConversations(r.Context(), userID, limit, offset)
	if err != nil {
		status, message := ErrorNormalizer(err)
		http.Error(w, message, status)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(conversations); err != nil {
		http.Error(w, "failed to encode conversations", http.StatusInternalServerError)
	}
}

func (h *Handler) MarkASRead(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPatch && r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	senderId := r.Context().Value(utils.UserIdContextKey).(int)
	msgID, errRec := strconv.Atoi(r.PathValue("id"))
	if errRec != nil {
		http.Error(w, "error in converting message id", http.StatusBadRequest)
		return
	}
	resError := h.svc.MArkASRead(r.Context(), msgID, senderId)
	if resError != nil {
		status, msg := ErrorNormalizer(resError)
		http.Error(w, msg, status)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) MarkConversationAsRead(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value(utils.UserIdContextKey).(int)
	otherUserID, err := strconv.Atoi(r.PathValue("id"))
	if err != nil || otherUserID <= 0 {
		http.Error(w, "invalid conversation user id", http.StatusBadRequest)
		return
	}

	if err := h.svc.MarkConversationAsRead(r.Context(), userID, otherUserID); err != nil {
		status, message := ErrorNormalizer(err)
		http.Error(w, message, status)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
