//go:build windows

package services

import (
	"errors"
	"path/filepath"
	"runtime"
	"strings"
	"syscall"
	"unsafe"
)

const (
	cfHDrop      = 15
	gmemMoveable = 0x0002
	gmemZeroInit = 0x0040
)

var (
	user32             = syscall.NewLazyDLL("user32.dll")
	kernel32           = syscall.NewLazyDLL("kernel32.dll")
	procOpenClipboard  = user32.NewProc("OpenClipboard")
	procCloseClipboard = user32.NewProc("CloseClipboard")
	procEmptyClipboard = user32.NewProc("EmptyClipboard")
	procSetClipboard   = user32.NewProc("SetClipboardData")
	procGlobalAlloc    = kernel32.NewProc("GlobalAlloc")
	procGlobalLock     = kernel32.NewProc("GlobalLock")
	procGlobalUnlock   = kernel32.NewProc("GlobalUnlock")
	procGlobalFree     = kernel32.NewProc("GlobalFree")
)

type dropFiles struct {
	PFiles uint32
	X      int32
	Y      int32
	FNC    int32
	FWide  int32
}

func CopyFilesToClipboard(paths []string) error {
	cleaned := []string{}
	for _, path := range paths {
		path = strings.TrimSpace(path)
		if path == "" {
			continue
		}
		absolute, err := filepath.Abs(path)
		if err != nil {
			return err
		}
		cleaned = append(cleaned, absolute)
	}
	if len(cleaned) == 0 {
		return errors.New("no files to copy")
	}

	runtime.LockOSThread()
	defer runtime.UnlockOSThread()

	utf16Values := []uint16{}
	for _, path := range cleaned {
		utf16Values = append(utf16Values, syscall.StringToUTF16(path)...)
	}
	utf16Values = append(utf16Values, 0)

	headerSize := unsafe.Sizeof(dropFiles{})
	totalBytes := uintptr(headerSize) + uintptr(len(utf16Values))*unsafe.Sizeof(uint16(0))
	handle, _, err := procGlobalAlloc.Call(gmemMoveable|gmemZeroInit, totalBytes)
	if handle == 0 {
		return err
	}
	locked, _, err := procGlobalLock.Call(handle)
	if locked == 0 {
		_, _, _ = procGlobalFree.Call(handle)
		return err
	}

	header := (*dropFiles)(unsafe.Pointer(locked))
	header.PFiles = uint32(headerSize)
	header.FWide = 1
	target := unsafe.Pointer(locked + headerSize)
	copy(unsafe.Slice((*uint16)(target), len(utf16Values)), utf16Values)
	_, _, _ = procGlobalUnlock.Call(handle)

	opened, _, err := procOpenClipboard.Call(0)
	if opened == 0 {
		_, _, _ = procGlobalFree.Call(handle)
		return err
	}
	defer procCloseClipboard.Call()
	if emptied, _, err := procEmptyClipboard.Call(); emptied == 0 {
		_, _, _ = procGlobalFree.Call(handle)
		return err
	}
	if set, _, err := procSetClipboard.Call(cfHDrop, handle); set == 0 {
		_, _, _ = procGlobalFree.Call(handle)
		return err
	}
	return nil
}
