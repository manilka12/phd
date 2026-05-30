package models

type Lab struct {
	ID                  string `json:"id"`
	LabName             string `json:"labName"`
	UniversityID        string `json:"universityId"`
	UniversityName      string `json:"universityName"`
	DepartmentID        string `json:"departmentId"`
	DepartmentName      string `json:"departmentName"`
	OfficialURL         string `json:"officialUrl"`
	ResearchAreas       string `json:"researchAreas"`
	DirectorProfessorID string `json:"directorProfessorId"`
	DirectorName        string `json:"directorName"`
	Members             string `json:"members"`
	CurrentProjects     string `json:"currentProjects"`
	FundingNotes        string `json:"fundingNotes"`
	Status              string `json:"status"`
	Notes               string `json:"notes"`
	CreatedAt           string `json:"createdAt"`
	UpdatedAt           string `json:"updatedAt"`
}

type LabInput struct {
	LabName             string `json:"labName"`
	UniversityID        string `json:"universityId"`
	UniversityName      string `json:"universityName"`
	DepartmentID        string `json:"departmentId"`
	OfficialURL         string `json:"officialUrl"`
	ResearchAreas       string `json:"researchAreas"`
	DirectorProfessorID string `json:"directorProfessorId"`
	Members             string `json:"members"`
	CurrentProjects     string `json:"currentProjects"`
	FundingNotes        string `json:"fundingNotes"`
	Status              string `json:"status"`
	Notes               string `json:"notes"`
}
