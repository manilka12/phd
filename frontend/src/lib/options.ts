export const priorityOptions = ["Low", "Medium", "High", "Critical"] as const;

export const applicationStyleOptions = [
  "Direct program application",
  "Professor-first application",
  "Lab/project-based PhD",
  "Department expression of interest",
  "Scholarship-first application",
  "Mixed",
  "Unknown",
] as const;

export const folderStatusOptions = [
  "Idea",
  "Researching university",
  "Researching professors",
  "Reading papers",
  "Preparing documents",
  "Email drafted",
  "Professor contacted",
  "Waiting reply",
  "Follow-up needed",
  "Positive professor reply",
  "Negative professor reply",
  "No response",
  "Preparing official application",
  "Application submitted",
  "Under review",
  "Interview invited",
  "Rejected",
  "Offer received",
  "Accepted",
  "Closed",
  "Archived",
] as const;

export const documentTypeOptions = [
  "CV",
  "SOP",
  "Research Proposal",
  "Cover Letter",
  "Transcript",
  "Degree Certificate",
  "IELTS / TOEFL",
  "Passport",
  "Recommendation Letter",
  "Writing Sample",
  "Publication List",
  "Portfolio",
  "Other",
] as const;

export const documentStatusOptions = [
  "Draft",
  "Needs editing",
  "Ready",
  "Final",
  "Sent to professor",
  "Submitted officially",
  "Archived",
  "Rejected version",
] as const;

export const supervisionStatusOptions = [
  "Unknown",
  "Possibly accepting students",
  "Accepting students",
  "Not accepting students",
  "Requires contact first",
  "Project only",
] as const;

export const fundingStatusOptions = [
  "Unknown",
  "Potential funding",
  "Has funded project",
  "Scholarship required",
  "No funding",
  "External funding required",
] as const;

export const scholarshipProgrammeFundingStatusOptions = [
  "fully funded",
  "stipend available",
  "tuition waiver only",
  "supervisor/project funded",
  "external scholarship required",
  "unknown",
] as const;

export const contactStageOptions = [
  "Not contacted",
  "Drafting email",
  "First email sent",
  "Waiting reply",
  "Follow-up 1 sent",
  "Follow-up 2 sent",
  "Reply received",
  "Closed",
] as const;

export const replyOutcomeOptions = [
  "Positive",
  "Asked for CV",
  "Asked for proposal",
  "Meeting suggested",
  "Rejected",
  "No funding",
  "Not accepting students",
  "No response",
  "Neutral / needs reply",
] as const;

export const emailTypeOptions = [
  "Initial outreach",
  "Follow-up",
  "CV/SOP send",
  "Proposal send",
  "Reply received",
  "Thank you",
  "Official application",
] as const;

export const emailStatusOptions = ["Draft", "Sent", "Received", "Waiting reply", "Replied", "Closed"] as const;
export const emailDirectionOptions = ["outbound", "inbound"] as const;

export const taskPriorityOptions = priorityOptions;
export const taskStatusOptions = ["open", "in progress", "waiting", "done", "cancelled"] as const;
export const taskActionTypeOptions = [
  "General",
  "Research university",
  "Research professor",
  "Read paper",
  "Draft email",
  "Follow-up",
  "Document",
  "Scholarship",
  "Deadline",
  "Portal submission",
] as const;

export const readStatusOptions = ["To read", "Reading", "Summarized", "Read", "Reviewed", "Not relevant"] as const;
