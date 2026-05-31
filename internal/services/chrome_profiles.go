package services

import (
	"encoding/json"
	"os"
	"path/filepath"
	"runtime"
	"sort"

	"phd-command-center/internal/models"
)

type chromeLocalState struct {
	Profile struct {
		InfoCache map[string]struct {
			Name      string `json:"name"`
			UserName  string `json:"user_name"`
			GAIAName  string `json:"gaia_name"`
			IsOmitted bool   `json:"is_omitted_from_profile_list"`
		} `json:"info_cache"`
	} `json:"profile"`
}

func chromeUserDataDir() string {
	if runtime.GOOS == "windows" {
		if localAppData := os.Getenv("LOCALAPPDATA"); localAppData != "" {
			return filepath.Join(localAppData, "Google", "Chrome", "User Data")
		}
	}
	home, err := os.UserHomeDir()
	if err != nil {
		return ""
	}
	switch runtime.GOOS {
	case "darwin":
		return filepath.Join(home, "Library", "Application Support", "Google", "Chrome")
	default:
		return filepath.Join(home, ".config", "google-chrome")
	}
}

func ChromeExecutablePath() string {
	candidates := []string{}
	if runtime.GOOS == "windows" {
		if programFiles := os.Getenv("PROGRAMFILES"); programFiles != "" {
			candidates = append(candidates, filepath.Join(programFiles, "Google", "Chrome", "Application", "chrome.exe"))
		}
		if programFilesX86 := os.Getenv("PROGRAMFILES(X86)"); programFilesX86 != "" {
			candidates = append(candidates, filepath.Join(programFilesX86, "Google", "Chrome", "Application", "chrome.exe"))
		}
		if localAppData := os.Getenv("LOCALAPPDATA"); localAppData != "" {
			candidates = append(candidates, filepath.Join(localAppData, "Google", "Chrome", "Application", "chrome.exe"))
		}
	}
	if runtime.GOOS == "darwin" {
		candidates = append(candidates, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
	}
	for _, candidate := range candidates {
		if _, err := os.Stat(candidate); err == nil {
			return candidate
		}
	}
	return ""
}

func ListChromeProfiles() ([]models.ChromeProfile, error) {
	userDataDir := chromeUserDataDir()
	if userDataDir == "" {
		return []models.ChromeProfile{}, nil
	}
	bytes, err := os.ReadFile(filepath.Join(userDataDir, "Local State"))
	if err != nil {
		if os.IsNotExist(err) {
			return []models.ChromeProfile{}, nil
		}
		return nil, err
	}
	return chromeProfilesFromLocalStateBytes(bytes, userDataDir)
}

func chromeProfilesFromLocalStateBytes(bytes []byte, userDataDir string) ([]models.ChromeProfile, error) {
	var localState chromeLocalState
	if err := json.Unmarshal(bytes, &localState); err != nil {
		return nil, err
	}
	profiles := []models.ChromeProfile{}
	for dir, info := range localState.Profile.InfoCache {
		if info.IsOmitted {
			continue
		}
		name := valueOr(info.Name, info.GAIAName)
		if name == "" {
			name = dir
		}
		profiles = append(profiles, models.ChromeProfile{
			ProfileDir:  dir,
			Name:        name,
			Email:       info.UserName,
			UserDataDir: userDataDir,
		})
	}
	sort.SliceStable(profiles, func(i, j int) bool {
		if profiles[i].ProfileDir == "Default" {
			return true
		}
		if profiles[j].ProfileDir == "Default" {
			return false
		}
		return profiles[i].Name < profiles[j].Name
	})
	return profiles, nil
}
