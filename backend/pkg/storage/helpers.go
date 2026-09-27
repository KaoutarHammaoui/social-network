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

func imageDirectory(category string) string {
	switch category {
	case "profile":
		return "uploads/avatars"
	case "posts":
		return "uploads/posts"
	case "groups":
		return "uploads/groups"
	default:
		return "uploads"
	}
}

func ImageDir(category string) (string, error) {
	return utils.GetAbsolutePath(imageDirectory(category))
}

func UploadDir() (string, error) {
	return utils.GetAbsolutePath("uploads")
}