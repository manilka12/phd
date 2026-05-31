package services

import "strings"

func execDeleteStatements(exec dbExecutor, id string, statements []string) error {
	for _, stmt := range statements {
		args := []any{id}
		if strings.Count(stmt, "?") == 2 {
			args = []any{id, id}
		}
		if _, err := exec.Exec(stmt, args...); err != nil {
			return err
		}
	}
	return nil
}
