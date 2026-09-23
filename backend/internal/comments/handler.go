package comments

import (
	"database/sql"
	"errors"
	"net/http"
	"social/pkg/httputil"
	"social/pkg/utils"
	"strconv"
	"strings"
)

type Handler struct {
	svc *CommentService
}

func NewHandler(svc *CommentService) *Handler {
	return &Handler{svc: svc}
}

func (c *Handler) CreateCommentHandler(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	if r.Method != "POST" {
		httputil.Error(w, http.StatusMethodNotAllowed, "Method Not Allowed")
		return
	}

	contentType := r.Header.Get("Content-Type")
	if !strings.HasPrefix(contentType, "multipart/form-data") {
		httputil.Error(w, http.StatusBadRequest, "Content Type :multipart/form-data")
		return
	}

	data := CommentRequest{}
	id, err := strconv.Atoi(r.FormValue("postId"))
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, "Id Post Invalid")
		return
	}
	data.PostId = id
	data.Content = r.FormValue("content")

	file, header, err := r.FormFile("myImage")
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, err.Error())
		return
	}
	defer file.Close()
	imagePath, err := c.svc.ValidateInputCreateComment(ctx, data, file, *header)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			httputil.Error(w, http.StatusBadRequest, err.Error())
			return
		}
		httputil.Error(w, http.StatusInternalServerError, err.Error())
		return
	}
	if err := c.svc.CheckUserCommentPost(ctx, data.PostId); err != nil {
		httputil.Error(w, http.StatusBadRequest, err.Error())
		return
	} 
	comment := Comment{
		PostId:  data.PostId,
		UserId:  ctx.Value(utils.UserIdContextKey).(int),
		Content: data.Content,
		Image:   imagePath,
	}
	_, err = c.svc.repo.InsertComment(ctx, &comment)
	if err != nil {
		httputil.Error(w, http.StatusInternalServerError, err.Error())
		return
	}
}
