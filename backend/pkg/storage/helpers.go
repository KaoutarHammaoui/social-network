package storage

import "social/pkg/utils"

func GenerateFileName(extension string) (string, error) {
	id, err := utils.GenerateRandomId()
	if err != nil {
		return "", err
	}
	return id + extension, nil
}

func FileExt(fileType string) string {
	switch fileType {
	case "image/jpeg":
		return ".jpeg"
	case "image/png":
		return ".png"
	case "image/gif":
		return ".gif"
	default:
		return ""
	}
}

func ImageDir(category string) (string,error) {
	var subDir string

	switch category {
	case "profile":
		subDir = "uploads/avatars"
	case "posts":
		subDir = "uploads/posts"
	case "groups":
		subDir = "uploads/groups"
	case "comments":
		subDir = "uploads/comments"
	default:
		subDir = "uploads"
	}

	return utils.GetAbsolutePath(subDir)
}
