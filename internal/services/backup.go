package services

import (
	"fmt"
	"os"
	"path/filepath"
	"time"

	"phd-command-center/internal/models"
)

func (s *Store) BackupDatabase() (models.BackupResult, error) {
	root, err := s.getSetting("vault_root")
	if err != nil {
		return models.BackupResult{}, err
	}
	if root == "" {
		root = DefaultVaultRoot()
	}

	backupDir := filepath.Join(root, "00_SYSTEM", "database_backups")
	if err := os.MkdirAll(backupDir, 0o755); err != nil {
		return models.BackupResult{}, err
	}

	createdAt := time.Now().Format("20060102_150405")
	backupPath := filepath.Join(backupDir, fmt.Sprintf("command-center_%s.sqlite", createdAt))
	_, _ = s.database.Conn.Exec("PRAGMA wal_checkpoint(FULL)")
	if _, err := s.database.Conn.Exec("VACUUM INTO " + sqliteStringLiteral(backupPath)); err != nil {
		return models.BackupResult{}, err
	}

	stamp := now()
	_ = s.setSetting("last_database_backup", stamp)
	return models.BackupResult{Path: backupPath, CreatedAt: stamp}, nil
}
