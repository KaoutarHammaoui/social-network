package comments

import (
	"database/sql"
	"net/http"
)

func RegisterRoutes(mux *http.ServeMux, db *sql.DB) {
	commentRepo := NewCommentRepository(db)
	commentSvc := NewCommentService(commentRepo)
	h := NewHandler(commentSvc)
	mux.Handle("/api/posts", http.HandlerFunc(h.CreateCommentHandler))

}
