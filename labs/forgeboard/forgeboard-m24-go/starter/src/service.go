package service

import (
	"errors"
	"fmt"
)

var ErrNotFound = errors.New("task not found")

func LoadTitle(id string, err error) (string, error) {
	return "", fmt.Errorf("load %s: %v", id, err)
}
