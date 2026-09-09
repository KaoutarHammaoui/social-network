package storage

import "social/pkg/utils"

func GenerateFileName(extension string) (string, error) {
	id, err := utils.GenerateRandomId()
	if err != nil {
		return "", err
	}
	return id + extension, nil
}

func FileExt(fileType string) string{
	switch fileType{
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

func ImageDir(category string) string {
	switch category {
		case "profile":
			return UploadAvatarDir
		case "posts":
			return UploadPostsDir
		case "groups":
			return  UploadGroupsDir
		default:
			return "../../uploads"
	}
}