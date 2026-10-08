package chat

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"social/pkg/utils"
)

type GroupMsgRequest struct {
	Content string `json:"content"`
}

func (h *Handler) SendGroupMessage(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	groupID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, "error in converting group id", http.StatusBadRequest)
		return
	}

	var req GroupMsgRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "error decoding body", http.StatusBadRequest)
		return
	}

	if strings.TrimSpace(req.Content) == "" {
		http.Error(w, "content cannot be empty", http.StatusBadRequest)
		return
	}

	senderID := r.Context().Value(utils.UserIdContextKey).(int)

	msg, err := h.svc.SendGroupMsg(r.Context(), groupID, senderID, req.Content)
	if err != nil {
		status, respMsg := ErrorNormalizer(err)
		http.Error(w, respMsg, status)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(msg)
}

func (h *Handler) GetGroupMessages(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	groupID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, "error in converting group id", http.StatusBadRequest)
		return
	}

	requesterID := r.Context().Value(utils.UserIdContextKey).(int)

	limit, err := strconv.Atoi(r.URL.Query().Get("limit"))
	if err != nil || limit <= 0 {
		limit = 20
	}
	offset, err := strconv.Atoi(r.URL.Query().Get("offset"))
	if err != nil || offset < 0 {
		offset = 0
	}

	msgs, err := h.svc.GetGroupMessages(r.Context(), groupID, requesterID, limit, offset)
	if err != nil {
		status, respMsg := ErrorNormalizer(err)
		http.Error(w, respMsg, status)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(msgs)
}