package models

type University struct {
	ID                   string `json:"id"`
	Name                 string `json:"name"`
	CountryID            string `json:"countryId"`
	CountryName          string `json:"countryName"`
	City                 string `json:"city"`
	State                string `json:"state"`
	LogoImagePath        string `json:"logoImagePath"`
	CoverImagePath       string `json:"coverImagePath"`
	OfficialURL          string `json:"officialUrl"`
	GraduateResearchURL  string `json:"graduateResearchUrl"`
	ScholarshipURL       string `json:"scholarshipUrl"`
	ApplicationPortalURL string `json:"applicationPortalUrl"`
	ApplicationStyle     string `json:"applicationStyle"`
	Priority             string `json:"priority"`
	Status               string `json:"status"`
	VaultPath            string `json:"vaultPath"`
	Notes                string `json:"notes"`
	CreatedAt            string `json:"createdAt"`
	UpdatedAt            string `json:"updatedAt"`
}

type UniversityInput struct {
	Name                 string `json:"name"`
	CountryID            string `json:"countryId"`
	CountryName          string `json:"countryName"`
	City                 string `json:"city"`
	State                string `json:"state"`
	LogoImagePath        string `json:"logoImagePath"`
	CoverImagePath       string `json:"coverImagePath"`
	OfficialURL          string `json:"officialUrl"`
	GraduateResearchURL  string `json:"graduateResearchUrl"`
	ScholarshipURL       string `json:"scholarshipUrl"`
	ApplicationPortalURL string `json:"applicationPortalUrl"`
	ApplicationStyle     string `json:"applicationStyle"`
	Priority             string `json:"priority"`
	Status               string `json:"status"`
	Notes                string `json:"notes"`
}

type UniversityContact struct {
	ID                  string `json:"id"`
	UniversityID        string `json:"universityId"`
	UniversityName      string `json:"universityName"`
	Label               string `json:"label"`
	Email               string `json:"email"`
	ContactType         string `json:"contactType"`
	Notes               string `json:"notes"`
	LinkedEmailThreadID string `json:"linkedEmailThreadId"`
	CreatedAt           string `json:"createdAt"`
	UpdatedAt           string `json:"updatedAt"`
}

type UniversityContactInput struct {
	UniversityID        string `json:"universityId"`
	Label               string `json:"label"`
	Email               string `json:"email"`
	ContactType         string `json:"contactType"`
	Notes               string `json:"notes"`
	LinkedEmailThreadID string `json:"linkedEmailThreadId"`
}
