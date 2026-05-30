package db

import (
	"database/sql"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"

	_ "modernc.org/sqlite"
)

type DB struct {
	Conn *sql.DB
	Path string
}

func Open(path string) (*DB, error) {
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return nil, err
	}
	preExisting := existingDatabaseFile(path)

	conn, err := sql.Open("sqlite", path)
	if err != nil {
		return nil, err
	}

	pragmas := []string{
		"PRAGMA foreign_keys = ON",
		"PRAGMA journal_mode = WAL",
		"PRAGMA busy_timeout = 5000",
		"PRAGMA synchronous = NORMAL",
	}
	for _, pragma := range pragmas {
		if _, err := conn.Exec(pragma); err != nil {
			_ = conn.Close()
			return nil, fmt.Errorf("%s: %w", pragma, err)
		}
	}

	database := &DB{Conn: conn, Path: path}
	if preExisting {
		pending, err := database.hasPendingMigrations()
		if err != nil {
			_ = conn.Close()
			return nil, err
		}
		if pending {
			if err := database.backupBeforeMigration(); err != nil {
				_ = conn.Close()
				return nil, err
			}
		}
	}
	if err := database.Migrate(); err != nil {
		_ = conn.Close()
		return nil, err
	}

	return database, nil
}

func (d *DB) Close() error {
	if d == nil || d.Conn == nil {
		return nil
	}
	return d.Conn.Close()
}

func existingDatabaseFile(path string) bool {
	info, err := os.Stat(path)
	return err == nil && !info.IsDir() && info.Size() > 0
}

func (d *DB) hasPendingMigrations() (bool, error) {
	var tableCount int
	if err := d.Conn.QueryRow("SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = 'schema_migrations'").Scan(&tableCount); err != nil {
		return false, err
	}
	if tableCount == 0 {
		return true, nil
	}
	var version sql.NullInt64
	if err := d.Conn.QueryRow("SELECT MAX(version) FROM schema_migrations").Scan(&version); err != nil {
		return false, err
	}
	return !version.Valid || int(version.Int64) < len(migrations), nil
}

func (d *DB) backupBeforeMigration() error {
	backupDir := filepath.Join(filepath.Dir(d.Path), "migration_backups")
	if err := os.MkdirAll(backupDir, 0o755); err != nil {
		return err
	}
	base := strings.TrimSuffix(filepath.Base(d.Path), filepath.Ext(d.Path))
	if base == "" {
		base = "command-center"
	}
	backupPath := filepath.Join(backupDir, fmt.Sprintf("%s_pre_migration_%s.sqlite", base, time.Now().UTC().Format("20060102_150405_000000000")))
	_, _ = d.Conn.Exec("PRAGMA wal_checkpoint(FULL)")
	if _, err := d.Conn.Exec("VACUUM INTO " + sqliteStringLiteral(backupPath)); err != nil {
		return fmt.Errorf("backup before migration: %w", err)
	}
	return nil
}

func sqliteStringLiteral(value string) string {
	return "'" + strings.ReplaceAll(value, "'", "''") + "'"
}
