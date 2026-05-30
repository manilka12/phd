package models

type Scholarship struct {
	ID                string `json:"id"`
	ScholarshipName   string `json:"scholarshipName"`
	CountryID         string `json:"countryId"`
	CountryName       string `json:"countryName"`
	UniversityID      string `json:"universityId"`
	UniversityName    string `json:"universityName"`
	ProgramID         string `json:"programId"`
	ProgramName       string `json:"programName"`
	FundingType       string `json:"fundingType"`
	Amount            string `json:"amount"`
	Coverage          string `json:"coverage"`
	Eligibility       string `json:"eligibility"`
	Deadline          string `json:"deadline"`
	OfficialURL       string `json:"officialUrl"`
	ApplicationURL    string `json:"applicationUrl"`
	RequiredDocuments string `json:"requiredDocuments"`
	Status            string `json:"status"`
	Notes             string `json:"notes"`
	CreatedAt         string `json:"createdAt"`
	UpdatedAt         string `json:"updatedAt"`
}

type ScholarshipInput struct {
	ScholarshipName   string `json:"scholarshipName"`
	CountryID         string `json:"countryId"`
	CountryName       string `json:"countryName"`
	UniversityID      string `json:"universityId"`
	UniversityName    string `json:"universityName"`
	ProgramID         string `json:"programId"`
	FundingType       string `json:"fundingType"`
	Amount            string `json:"amount"`
	Coverage          string `json:"coverage"`
	Eligibility       string `json:"eligibility"`
	Deadline          string `json:"deadline"`
	OfficialURL       string `json:"officialUrl"`
	ApplicationURL    string `json:"applicationUrl"`
	RequiredDocuments string `json:"requiredDocuments"`
	Status            string `json:"status"`
	Notes             string `json:"notes"`
}
