package services

import "database/sql"

func (s *Store) withTx(fn func(tx *sql.Tx) error) error {
	tx, err := s.database.Conn.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if err := fn(tx); err != nil {
		return err
	}
	return tx.Commit()
}
