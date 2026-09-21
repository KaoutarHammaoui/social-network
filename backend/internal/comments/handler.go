package comments

import (
	"net/http"
	"social/pkg/httputil"
)

type Handler struct {
	svc *CommentService
}

func NewHandler(svc *CommentService) *Handler {
	return &Handler{svc: svc}
}

func (c *Handler) CreateCommentHandler(w http.ResponseWriter, r *http.Request){
	if r.Method != "POST" {
		httputil.Error(w, http.Status)
	}
}