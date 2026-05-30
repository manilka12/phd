package models

type AppSettings struct {
	VaultRoot string `json:"vaultRoot"`
	DBPath    string `json:"dbPath"`
}

type AppSettingsInput struct {
	VaultRoot string `json:"vaultRoot"`
}

type BackupResult struct {
	Path      string `json:"path"`
	CreatedAt string `json:"createdAt"`
}
