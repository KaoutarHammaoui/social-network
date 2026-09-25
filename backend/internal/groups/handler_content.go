package groups

import (
	"fmt"
	"net/http"
	"strings"

	"social/pkg/httputil"
)

// CreateGroupPost handles POST /api/groups/{id}/posts.
func (h *Handler) CreateGroupPost(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}

	var req CreateGroupPostRequest
	req.Title = strings.TrimSpace(r.FormValue("title"))
	req.Content = strings.TrimSpace(r.FormValue("content"))
	image, imageHeader, err := r.FormFile("myImage")

	if err != nil && err != http.ErrMissingFile {
		fmt.Println("err", err)
		httputil.Error(w, http.StatusBadRequest, "failed to read image file")
		return
	}
	if image != nil {
		defer image.Close()
	}

	req.Image = image
	req.ImageHeader = imageHeader

	post, err := h.svc.CreateGroupPost(r.Context(), groupID, req)
	if err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusCreated, post)
}

// ListGroupPosts handles GET /api/groups/{id}/posts.
func (h *Handler) ListGroupPosts(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}

	posts, err := h.svc.ListGroupPosts(r.Context(), groupID, r.URL.Query().Get("page"))
	if err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, posts)
}

// GetGroupPost handles GET /api/groups/{id}/posts/{postId}.
func (h *Handler) GetGroupPost(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}
	postID, ok := pathID(w, r, "postId")
	if !ok {
		return
	}

	post, err := h.svc.GetGroupPost(r.Context(), groupID, postID)
	if err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, post)
}

// CreateComment handles POST /api/groups/{id}/posts/{postId}/comments.
func (h *Handler) CreateComment(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}
	postID, ok := pathID(w, r, "postId")
	if !ok {
		return
	}

	var req CreateCommentRequest
	req.Content = strings.TrimSpace(r.FormValue("content"))

	image, imageHeader, err := r.FormFile("myImage")

	// Empty file allowed
	if err != nil && err != http.ErrMissingFile {
		httputil.Error(w, http.StatusBadRequest, "failed to read image file")
		return
	}
	if image != nil {
		defer image.Close()
	}

	req.Image = image
	req.ImageHeader = imageHeader

	comment, err := h.svc.CreateComment(r.Context(), groupID, postID, req)
	if err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusCreated, comment)
}

// ListComments handles GET /api/groups/{id}/posts/{postId}/comments.
func (h *Handler) ListComments(w http.ResponseWriter, r *http.Request) {
	groupID, ok := pathID(w, r, "id")
	if !ok {
		return
	}
	postID, ok := pathID(w, r, "postId")
	if !ok {
		return
	}

	comments, err := h.svc.ListComments(r.Context(), groupID, postID, r.URL.Query().Get("page"))
	if err != nil {
		writeServiceError(w, err)
		return
	}
	httputil.JSON(w, http.StatusOK, comments)
}
