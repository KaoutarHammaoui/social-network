
package comments

import (
	"errors"
	"fmt"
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

	if err != nil && !errors.Is(err, http.ErrMissingFile) {
		httputil.Error(w, http.StatusBadRequest, err.Error())
		return
	}

	if errors.Is(err, http.ErrMissingFile) {
		file = nil
		header = nil
	}

	imagePath, err := c.svc.ValidateInputCreateComment(ctx, data, file, header)
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, err.Error())
		return
	}
	if file != nil {
		defer file.Close()
	}

	if imagePath == "" && strings.TrimSpace(data.Content) == "" {
		httputil.Error(w, http.StatusBadRequest, "A comment must contain at least either text content or an image")
		return
	}
	if err := c.svc.CheckUserCommentPost(ctx, data.PostId); err != nil {
		httputil.Error(w, http.StatusBadRequest, err.Error())
		return
	}
	userID := ctx.Value(utils.UserIdContextKey).(int)

	comment := Comment{
		PostId:  data.PostId,
		UserId:  userID,
		Content: data.Content,
		Image:   imagePath,
	}
	_, err = c.svc.repo.InsertComment(ctx, &comment)
	if err != nil {
		httputil.Error(w, http.StatusInternalServerError, err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, "Comment created Succ")
}

func (c *Handler) GetCommentsByPostId(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	if r.Method != "GET" {
		httputil.Error(w, http.StatusBadRequest, "Method Not Allowed")
		return
	}

	nLimit := r.URL.Query().Get("limit")
	limit, err := strconv.Atoi(nLimit)
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, "Invalid number Limit")
		return
	}

	cursorCreatedAt := r.URL.Query().Get("cursorCreatedAt")

	cursorID := 0

	if cursorCreatedAt != "" {
		nCursorID := r.URL.Query().Get("cursorId")

		cursorID, err = strconv.Atoi(nCursorID)
		if err != nil {
			httputil.Error(w, http.StatusBadRequest, "Invalid cursor ID")
			return
		}
	}
	nId := r.PathValue("id")
	postId, err := strconv.Atoi(nId)
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, "Invalid number Post Id")
		return
	}
	if err := c.svc.CheckUserCommentPost(ctx, postId); err != nil {
		httputil.Error(w, http.StatusBadRequest, "This User cannot see Comments of this Post Private")
		return
	}
	comments, err := c.svc.repo.GetCommentsByIdPost(ctx, postId, limit, cursorID, cursorCreatedAt)
	if err != nil {
		httputil.Error(w, http.StatusInternalServerError, err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, comments)
}

func (c *Handler) GetCommentsLengthByPostId(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	n := r.PathValue("postId")
	postId, err := strconv.Atoi(n)
	if err != nil {
		httputil.Error(w, http.StatusBadRequest, "Invalid number Post Id")
		return
	}

	count, err := c.svc.repo.GetCountCommentsByPost(ctx, postId)
	if err != nil {
		httputil.Error(w, http.StatusInternalServerError, err.Error())
		return
	}
	fmt.Println(postId, count)
	httputil.JSON(w, http.StatusOK, map[string]int{"count": count})
}