package models

type ApplicationFolder struct {
	ID                           string `json:"id"`
	Title                        string `json:"title"`
	DisplayTitleOverride         string `json:"displayTitleOverride"`
	NextActionGenerated          string `json:"nextActionGenerated"`
	NextActionManual             string `json:"nextActionManual"`
	NextActionSource             string `json:"nextActionSource"`
	SourceVerificationStatus     string `json:"sourceVerificationStatus"`
	CountryID                    string `json:"countryId"`
	CountryName                  string `json:"countryName"`
	UniversityID                 string `json:"universityId"`
	UniversityName               string `json:"universityName"`
	DepartmentID                 string `json:"departmentId"`
	DepartmentName               string `json:"departmentName"`
	ProgramID                    string `json:"programId"`
	ProgramName                  string `json:"programName"`
	ProgrammeName                string `json:"programmeName"`
	ProgrammeDegreeLevel         string `json:"programmeDegreeLevel"`
	ProgrammeURL                 string `json:"programmeUrl"`
	ProgrammeApplicationURL      string `json:"programmeApplicationUrl"`
	ProgrammeFundingURL          string `json:"programmeFundingUrl"`
	ProgrammeIntake              string `json:"programmeIntake"`
	ProgrammeRequirements        string `json:"programmeRequirements"`
	ProgrammeIELTSRequirement    string `json:"programmeIeltsRequirement"`
	ProgrammeGRERequirement      string `json:"programmeGreRequirement"`
	ProgrammeSupervisorRequired  bool   `json:"programmeSupervisorRequired"`
	LabID                        string `json:"labId"`
	LabName                      string `json:"labName"`
	PrimaryProfessorID           string `json:"primaryProfessorId"`
	PrimaryProfessorName         string `json:"primaryProfessorName"`
	ScholarshipID                string `json:"scholarshipId"`
	ScholarshipName              string `json:"scholarshipName"`
	HasScholarship               bool   `json:"hasScholarship"`
	ScholarshipFundingType       string `json:"scholarshipFundingType"`
	ScholarshipAmount            string `json:"scholarshipAmount"`
	ScholarshipCoverage          string `json:"scholarshipCoverage"`
	ScholarshipEligibility       string `json:"scholarshipEligibility"`
	ScholarshipApplicationURL    string `json:"scholarshipApplicationUrl"`
	ScholarshipRequiredDocuments string `json:"scholarshipRequiredDocuments"`
	ScholarshipDeadline          string `json:"scholarshipDeadline"`
	ResearchTopic                string `json:"researchTopic"`
	ApplicationStyle             string `json:"applicationStyle"`
	FundingStatus                string `json:"fundingStatus"`
	OfficialURL                  string `json:"officialUrl"`
	Priority                     string `json:"priority"`
	FitScore                     int    `json:"fitScore"`
	Status                       string `json:"status"`
	Deadline                     string `json:"deadline"`
	NextAction                   string `json:"nextAction"`
	VaultPath                    string `json:"vaultPath"`
	Notes                        string `json:"notes"`
	LegacyTitle                  string `json:"legacyTitle"`
	SourceProgramID              string `json:"sourceProgramId"`
	SourceScholarshipID          string `json:"sourceScholarshipId"`
	CreatedAt                    string `json:"createdAt"`
	UpdatedAt                    string `json:"updatedAt"`
}

type ApplicationFolderInput struct {
	Title                        string `json:"title"`
	DisplayTitleOverride         string `json:"displayTitleOverride"`
	NextActionManual             string `json:"nextActionManual"`
	NextActionSource             string `json:"nextActionSource"`
	CountryID                    string `json:"countryId"`
	CountryName                  string `json:"countryName"`
	UniversityID                 string `json:"universityId"`
	UniversityName               string `json:"universityName"`
	DepartmentID                 string `json:"departmentId"`
	ProgramID                    string `json:"programId"`
	ProgramName                  string `json:"programName"`
	ProgrammeName                string `json:"programmeName"`
	ProgrammeDegreeLevel         string `json:"programmeDegreeLevel"`
	ProgrammeURL                 string `json:"programmeUrl"`
	ProgrammeApplicationURL      string `json:"programmeApplicationUrl"`
	ProgrammeFundingURL          string `json:"programmeFundingUrl"`
	ProgrammeIntake              string `json:"programmeIntake"`
	ProgrammeRequirements        string `json:"programmeRequirements"`
	ProgrammeIELTSRequirement    string `json:"programmeIeltsRequirement"`
	ProgrammeGRERequirement      string `json:"programmeGreRequirement"`
	ProgrammeSupervisorRequired  bool   `json:"programmeSupervisorRequired"`
	LabID                        string `json:"labId"`
	PrimaryProfessorID           string `json:"primaryProfessorId"`
	ProfessorName                string `json:"professorName"`
	ScholarshipID                string `json:"scholarshipId"`
	ScholarshipName              string `json:"scholarshipName"`
	HasScholarship               bool   `json:"hasScholarship"`
	ScholarshipFundingType       string `json:"scholarshipFundingType"`
	ScholarshipAmount            string `json:"scholarshipAmount"`
	ScholarshipCoverage          string `json:"scholarshipCoverage"`
	ScholarshipEligibility       string `json:"scholarshipEligibility"`
	ScholarshipApplicationURL    string `json:"scholarshipApplicationUrl"`
	ScholarshipRequiredDocuments string `json:"scholarshipRequiredDocuments"`
	ScholarshipDeadline          string `json:"scholarshipDeadline"`
	ResearchTopic                string `json:"researchTopic"`
	ApplicationStyle             string `json:"applicationStyle"`
	FundingStatus                string `json:"fundingStatus"`
	OfficialURL                  string `json:"officialUrl"`
	Priority                     string `json:"priority"`
	FitScore                     int    `json:"fitScore"`
	Status                       string `json:"status"`
	Deadline                     string `json:"deadline"`
	NextAction                   string `json:"nextAction"`
	Notes                        string `json:"notes"`
	LegacyTitle                  string `json:"legacyTitle"`
	SourceProgramID              string `json:"sourceProgramId"`
	SourceScholarshipID          string `json:"sourceScholarshipId"`
}

type ApplicationFolderDetail struct {
	Folder              ApplicationFolder      `json:"folder"`
	Professors          []Professor            `json:"professors"`
	Documents           []DocumentVersion      `json:"documents"`
	Publications        []Publication          `json:"publications"`
	Emails              []Email                `json:"emails"`
	Tasks               []Task                 `json:"tasks"`
	Timeline            []TimelineEvent        `json:"timeline"`
	ProfessorOutreach   []OpportunityProfessor `json:"professorOutreach"`
	ActionRoadmap       []WorkflowAction       `json:"actionRoadmap"`
	CompletenessChecks  []ChecklistItem        `json:"completenessChecks"`
	SourceEvidenceCount int                    `json:"sourceEvidenceCount"`
}

type ChecklistItem struct {
	Label string `json:"label"`
	Done  bool   `json:"done"`
}

type WorkflowAction struct {
	Key        string `json:"key"`
	Label      string `json:"label"`
	State      string `json:"state"`
	Reason     string `json:"reason"`
	TargetType string `json:"targetType"`
	TargetID   string `json:"targetId"`
}

type Application = ApplicationFolder
type ApplicationInput = ApplicationFolderInput
type ApplicationDetail = ApplicationFolderDetail
type ApplicationProfessor = OpportunityProfessor
