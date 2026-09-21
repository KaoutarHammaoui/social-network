package comments

type CommentService struct {
	repo *CommentsRepository
}

func NewCommentService(repo *CommentsRepository) *CommentService {
	return &CommentService{
		repo: repo,
	}
}
