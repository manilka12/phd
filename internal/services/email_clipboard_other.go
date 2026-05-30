//go:build !windows

package services

import "errors"

func CopyFilesToClipboard(paths []string) error {
	return errors.New("direct file clipboard is not supported on this system")
}
