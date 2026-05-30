package services

import (
	"database/sql"
	"errors"

	"phd-command-center/internal/models"
)

func (s *Store) getSetting(key string) (string, error) {
	var value string
	err := s.database.Conn.QueryRow("SELECT value FROM settings WHERE key = ?", key).Scan(&value)
	if errors.Is(err, sql.ErrNoRows) {
		return "", nil
	}
	return value, err
}

func (s *Store) setSetting(key string, value string) error {
	_, err := s.database.Conn.Exec(`
INSERT INTO settings(key, value, updated_at)
VALUES (?, ?, ?)
ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
`, key, value, now())
	return err
}

func (s *Store) GetSettings() (models.AppSettings, error) {
	vaultRoot, err := s.getSetting("vault_root")
	if err != nil {
		return models.AppSettings{}, err
	}
	if vaultRoot == "" {
		vaultRoot = DefaultVaultRoot()
	}
	return models.AppSettings{VaultRoot: vaultRoot, DBPath: s.database.Path}, nil
}

func (s *Store) UpdateSettings(input models.AppSettingsInput) (models.AppSettings, error) {
	vaultRoot := clean(input.VaultRoot)
	if vaultRoot == "" {
		vaultRoot = DefaultVaultRoot()
	}
	if err := s.setSetting("vault_root", vaultRoot); err != nil {
		return models.AppSettings{}, err
	}
	s.vault = NewVaultService(vaultRoot, s.database.Path)
	if err := s.vault.EnsureRoot(); err != nil {
		return models.AppSettings{}, err
	}
	return s.GetSettings()
}
