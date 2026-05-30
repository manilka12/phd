package services

import (
	"os"
	"path/filepath"
	"time"

	"phd-command-center/internal/db"
)

const timeLayout = time.RFC3339

type Store struct {
	database *db.DB
	vault    *VaultService
}

func (s *Store) Close() error {
	if s == nil || s.database == nil {
		return nil
	}
	return s.database.Close()
}

func NewStore() (*Store, error) {
	configDir, err := os.UserConfigDir()
	if err != nil {
		return nil, err
	}

	dataDir := filepath.Join(configDir, "PhD Scholarship Command Center")
	dbPath := filepath.Join(dataDir, "command-center.sqlite")
	database, err := db.Open(dbPath)
	if err != nil {
		return nil, err
	}

	store := &Store{database: database}
	vaultRoot, err := store.getSetting("vault_root")
	if err != nil {
		_ = database.Close()
		return nil, err
	}
	if vaultRoot == "" {
		vaultRoot = DefaultVaultRoot()
		if err := store.setSetting("vault_root", vaultRoot); err != nil {
			_ = database.Close()
			return nil, err
		}
	}

	store.vault = NewVaultService(vaultRoot, dbPath)
	if err := store.vault.EnsureRoot(); err != nil {
		_ = database.Close()
		return nil, err
	}

	return store, nil
}
