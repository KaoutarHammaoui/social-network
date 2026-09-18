package posts

import "social/internal/users"

type PostService struct {
	repo     *PostRepository
	userRepo *users.UserRepository
}

func NewPostService(repo *PostRepository, userService *users.UserRepository) *PostService {
	return &PostService{
		repo:     repo,
		userRepo: userService,
	}
}
