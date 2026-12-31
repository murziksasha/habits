package service

import (
	"errors"
	"fmt"
)

var ErrNotFound = errors.New("task not found")

type TaskReader interface {
	GetTask(id string) (string, error)
}

func LoadTitle(reader TaskReader, id string) (string, error) {
	title, err := reader.GetTask(id)
	if err != nil {
		return "", fmt.Errorf("load %s: %w", id, err)
	}
	return title, nil
}
