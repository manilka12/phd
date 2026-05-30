package services

import (
	"phd-command-center/internal/models"
)

func (s *Store) ListPromptTemplates() ([]models.PromptTemplate, error) {
	rows, err := s.database.Conn.Query(`
SELECT id, name, entity_type, coalesce(description, ''), coalesce(system_instruction, ''), user_prompt_template,
  json_schema, coalesce(variables_json, ''), coalesce(version, 1), coalesce(is_default, 0), created_at, updated_at
FROM prompt_templates
ORDER BY entity_type, is_default DESC, name
`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	templates := []models.PromptTemplate{}
	for rows.Next() {
		var template models.PromptTemplate
		var isDefault int
		if err := rows.Scan(&template.ID, &template.Name, &template.EntityType, &template.Description, &template.SystemInstruction, &template.UserPromptTemplate, &template.JSONSchema, &template.VariablesJSON, &template.Version, &isDefault, &template.CreatedAt, &template.UpdatedAt); err != nil {
			return nil, err
		}
		template.IsDefault = isDefault == 1
		templates = append(templates, template)
	}
	return templates, rows.Err()
}
