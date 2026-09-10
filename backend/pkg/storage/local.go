package storage

import (
	"io"
	"mime/multipart"
	"os"
	"path/filepath"

)

// const (
// 	UploadAvatarDir= "uploads/avatars"
// 	UploadPostsDir= "uploads/posts"
// 	UploadGroupsDir= "uploads/groups"
// )

func SaveImage(image multipart.File, header *multipart.FileHeader, imageType string, category string) (string, error) {
	if image == nil {
		return "", nil
	}

	imageDir,err:=ImageDir(category)
	if err!=nil {
		return "",err
	}

	// Check dir exist
	err = os.MkdirAll(imageDir, 0o755)
	if err != nil {
		return "", err
	}

	// Get file extention
	ext := FileExt(imageType)

	// Random Name
	newimageName, err := GenerateFileName(ext)
	if err != nil {
		return "", err
	}

	// Path
	imagePath := filepath.Join(imageDir, newimageName)

	imageFile, err := os.Create(imagePath)
	if err != nil {
		return "", err
	}

	defer imageFile.Close()

	_, err = io.Copy(imageFile, image)
	if err != nil {
		imageFile.Close()
		os.Remove(imagePath)
		return "", err
	}

	return imagePath, nil
}

func DeleteImage(imagePath string) error{
	return os.Remove(imagePath)
}
