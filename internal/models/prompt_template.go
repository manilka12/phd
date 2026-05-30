package models

type PromptTemplate struct {
	ID                 string `json:"id"`
	Name               string `json:"name"`
	EntityType         string `json:"entityType"`
	Description        string `json:"description"`
	SystemInstruction  string `json:"systemInstruction"`
	UserPromptTemplate string `json:"userPromptTemplate"`
	JSONSchema         string `json:"jsonSchema"`
	VariablesJSON      string `json:"variablesJson"`
	Version            int    `json:"version"`
	IsDefault          bool   `json:"isDefault"`
	CreatedAt          string `json:"createdAt"`
	UpdatedAt          string `json:"updatedAt"`
}
