package models

type Program struct {
	ID                 string `json:"id"`
	ProgramName        string `json:"programName"`
	DegreeLevel        string `json:"degreeLevel"`
	UniversityID       string `json:"universityId"`
	UniversityName     string `json:"universityName"`
	DepartmentID       string `json:"departmentId"`
	DepartmentName     string `json:"departmentName"`
	OfficialURL        string `json:"officialUrl"`
	ApplicationURL     string `json:"applicationUrl"`
	FundingURL         string `json:"fundingUrl"`
	Deadline           string `json:"deadline"`
	Intake             string `json:"intake"`
	Requirements       string `json:"requirements"`
	IELTSRequirement   string `json:"ieltsRequirement"`
	GRERequirement     string `json:"greRequirement"`
	SupervisorRequired bool   `json:"supervisorRequired"`
	ApplicationStyle   string `json:"applicationStyle"`
	Notes              string `json:"notes"`
	Status             string `json:"status"`
	CreatedAt          string `json:"createdAt"`
	UpdatedAt          string `json:"updatedAt"`
}

type ProgramInput struct {
	ProgramName        string `json:"programName"`
	DegreeLevel        string `json:"degreeLevel"`
	UniversityID       string `json:"universityId"`
	UniversityName     string `json:"universityName"`
	DepartmentID       string `json:"departmentId"`
	OfficialURL        string `json:"officialUrl"`
	ApplicationURL     string `json:"applicationUrl"`
	FundingURL         string `json:"fundingUrl"`
	Deadline           string `json:"deadline"`
	Intake             string `json:"intake"`
	Requirements       string `json:"requirements"`
	IELTSRequirement   string `json:"ieltsRequirement"`
	GRERequirement     string `json:"greRequirement"`
	SupervisorRequired bool   `json:"supervisorRequired"`
	ApplicationStyle   string `json:"applicationStyle"`
	Notes              string `json:"notes"`
	Status             string `json:"status"`
}
