package storage

import (
	"io"
	"mime/multipart"
	"os"
	"path/filepath"
	"strings"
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

	imageDir, err := ImageDir(category)
	if err != nil {
		return "", err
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

	// Save the file to disk while storing a portable path in the database.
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

	return "/" + filepath.Join(imageDirectory(category), newimageName), nil
}

func DeleteImage(imagePath string) error {
	if imagePath == "" {
		return nil
	}

	// Absolute paths were persisted before uploads started using public paths.
	if filepath.IsAbs(imagePath) {
		return os.Remove(imagePath)
	}

	const uploadPrefix = "/uploads/"
	if !strings.HasPrefix(imagePath, uploadPrefix) {
		return os.ErrInvalid
	}

	uploadDir, err := UploadDir()
	if err != nil {
		return err
	}

	relativePath := strings.TrimPrefix(imagePath, uploadPrefix)
	if relativePath == "." || relativePath == ".." || strings.HasPrefix(relativePath, ".."+string(filepath.Separator)) {
		return os.ErrInvalid
	}

	path := filepath.Join(uploadDir, relativePath)
	return os.Remove(path)
}