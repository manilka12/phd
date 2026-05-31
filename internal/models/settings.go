package models

type AppSettings struct {
	VaultRoot                   string `json:"vaultRoot"`
	DBPath                      string `json:"dbPath"`
	PreferredChromeProfileDir   string `json:"preferredChromeProfileDir"`
	PreferredChromeProfileName  string `json:"preferredChromeProfileName"`
	PreferredChromeProfileEmail string `json:"preferredChromeProfileEmail"`
}

type AppSettingsInput struct {
	VaultRoot                   string `json:"vaultRoot"`
	PreferredChromeProfileDir   string `json:"preferredChromeProfileDir"`
	PreferredChromeProfileName  string `json:"preferredChromeProfileName"`
	PreferredChromeProfileEmail string `json:"preferredChromeProfileEmail"`
}

type BackupResult struct {
	Path      string `json:"path"`
	CreatedAt string `json:"createdAt"`
}

type ChromeProfile struct {
	ProfileDir  string `json:"profileDir"`
	Name        string `json:"name"`
	Email       string `json:"email"`
	UserDataDir string `json:"userDataDir"`
}
