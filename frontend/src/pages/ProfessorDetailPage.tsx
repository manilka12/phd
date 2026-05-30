import * as React from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  Link as LinkIcon,
  Mail,
  MessageSquare,
  MapPin,
  Phone,
  Plus,
  Send,
  UserRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FitScoreBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { PublicationDoiAutofill } from "@/components/shared/PublicationDoiAutofill";
import { api } from "@/lib/api";
import { contactStageOptions, replyOutcomeOptions } from "@/lib/options";
import { formatDate } from "@/lib/utils";
import type { ProfessorDetail, PublicationInput } from "@/lib/types";
import { imageSrc, initials, outreachColor } from "./professor-detail/helpers";
import {
  EmptyPanel,
  EmailConversationCard,
  groupEmailConversations,
  InfoRow,
  OverviewMetric,
  PaperCard,
  PreviewPanel,
  TimelineItem,
} from "./professor-detail/ProfessorDetailPanels";

/* ─── main page ─── */
export function ProfessorDetailPage() {
  const { id = "" } = useParams();
  const [detail, setDetail] = React.useState<ProfessorDetail | null>(null);
  const [photoFailed, setPhotoFailed] = React.useState(false);
  const [paperOpen, setPaperOpen] = React.useState(false);
  const [paperForm, setPaperForm] = React.useState<PublicationInput>({
    title: "",
    authors: "",
    year: new Date().getFullYear(),
    journal: "",
    doi: "",
    url: "",
    abstract: "",
    keywords: "",
    relevanceScore: 0,
    readStatus: "To read",
    useInEmail: false,
    userNotes: "",
  });

  const refresh = React.useCallback(() => {
    void api.getProfessor(id).then(setDetail);
  }, [id]);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  const currentPhoto = detail ? imageSrc(detail.professor.profilePhotoUrl || detail.professor.profilePhotoPath) : "";
  React.useEffect(() => {
    setPhotoFailed(false);
  }, [currentPhoto]);

  if (!detail) {
    return <div className="p-6 text-sm text-text-secondary">Loading professor...</div>;
  }

  const { professor } = detail;
  const photo = currentPhoto;
  const links = detail.links ?? [];
  const profileLinks = links.length
    ? links
    : professor.officialProfileUrl
      ? [{
          id: "official",
          professorId: professor.id,
          category: "academic",
          linkType: "university_profile",
          url: professor.officialProfileUrl,
          label: "Official profile",
          sourceUrl: "",
          verificationStatus: "unverified",
          isPrimary: true,
          lastCheckedAt: "",
          createdAt: professor.createdAt,
          updatedAt: professor.updatedAt,
        }]
      : [];

  const unreadCount = detail.emails.filter((e) => e.status === "Received" || e.status === "Unread").length;
  const conversations = groupEmailConversations(detail.emails);
  const outreachByFolder = new Map((detail.opportunityOutreach ?? []).map((item) => [item.folderId, item]));
  const latestEmail = [...detail.emails].sort((first, second) =>
    (second.receivedAt || second.sentAt || second.createdAt).localeCompare(first.receivedAt || first.sentAt || first.createdAt),
  )[0];

  async function saveProfessorPaper() {
    if (!paperForm.title?.trim()) {
      return;
    }
    await api.createPublication({
      ...paperForm,
      professorId: professor.id,
      professorIds: [professor.id],
    });
    setPaperForm({
      title: "",
      authors: "",
      year: new Date().getFullYear(),
      journal: "",
      doi: "",
      url: "",
      abstract: "",
      keywords: "",
      relevanceScore: 0,
      readStatus: "To read",
      useInEmail: false,
      userNotes: "",
    });
    setPaperOpen(false);
    refresh();
  }

  async function updateProgrammeStage(folderId: string, stage: string) {
    await api.updateOutreachStage(folderId, professor.id, { outreachStage: stage });
    refresh();
  }

  async function updateProgrammeOutcome(folderId: string, outcome: string) {
    await api.updateOutreachStage(folderId, professor.id, { latestOutcome: outcome });
    refresh();
  }

  async function markProgrammeReply(folderId: string) {
    await api.markProfessorReply(folderId, professor.id, "Neutral / needs reply");
    refresh();
  }

  async function markProgrammePositive(folderId: string) {
    await api.markOpportunityPositive(folderId, professor.id, "");
    refresh();
  }

  async function markProgrammeRejected(folderId: string) {
    await api.markOpportunityRejected(folderId, professor.id, "Rejected");
    refresh();
  }

  return (
    <div className="space-y-5 p-5">
      {/* ── Hero Section (spec §11.2) ── */}
      <div className="rounded-xl border border-border bg-surface p-6">
        <Link to="/professors" className="mb-4 inline-flex items-center gap-1 text-xs text-text-secondary transition hover:text-accent-blue">
          <ChevronRight className="h-3 w-3 rotate-180" /> Professors
        </Link>

        <div className="flex flex-wrap items-start gap-5">
          {/* Photo / Initials */}
          <div className="flex h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-border">
            {photo && !photoFailed ? (
              <img
                src={photo}
                alt=""
                className="h-full w-full object-cover"
                onError={() => setPhotoFailed(true)}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-purple-500/40 to-sky-500/40">
                <span className="text-2xl font-semibold text-white">{initials(professor.fullName)}</span>
              </div>
            )}
          </div>

          {/* Identity */}
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold tracking-tight text-text-primary">{professor.fullName}</h1>
            <p className="mt-1 text-sm text-text-secondary">
              {professor.title || "Professor"}
              {professor.departmentName ? ` · ${professor.departmentName}` : ""}
            </p>

            {/* University + Lab links */}
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
              {professor.universityName ? (
                <Link
                  to={professor.universityId ? `/universities/${professor.universityId}` : "#"}
                  className="inline-flex items-center gap-1 text-accent-blue transition hover:underline"
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  {professor.universityName}
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              ) : null}
            </div>

            {/* Status badges */}
            <div className="mt-3 flex flex-wrap gap-2">
              <FitScoreBadge value={professor.fitScore} />
              <Badge tone={outreachColor(detail.opportunityOutreach?.[0]?.outreachStage || professor.outreachStatus)}>{detail.opportunityOutreach?.[0]?.outreachStage || professor.outreachStatus || "No programme outreach"}</Badge>
              <Badge tone="blue">{professor.supervisionStatus || "Supervision unknown"}</Badge>
              <Badge tone="purple">{professor.fundingStatus || "Funding unknown"}</Badge>
            </div>

            {/* Email + unread */}
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
              {professor.email ? (
                <span className="flex items-center gap-1.5 text-text-secondary">
                  <Mail className="h-3.5 w-3.5 text-accent-cyan" />
                  <span className="font-mono text-text-primary">{professor.email}</span>
                </span>
              ) : null}
              {unreadCount > 0 ? (
                <span className="rounded-full border border-sky-400/30 bg-sky-400/15 px-2 py-0.5 text-[10px] font-mono text-sky-300">
                  {unreadCount} unread
                </span>
              ) : null}
            </div>

            {profileLinks.length ? (
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-text-secondary">
                {profileLinks.map((link) => (
                  <a
                    key={`${link.linkType}-${link.url}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-border bg-slate-950/40 px-2 py-1 transition hover:border-sky-400/50 hover:text-accent-blue"
                  >
                    <LinkIcon className="h-3 w-3" />
                    {link.label || link.linkType.replace(/_/g, " ")}
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* ── Tabs (spec §11.4) ── */}
      <Tabs defaultValue="Overview">
        <TabsList>
          {["Overview", "Publications", "Emails", "Applications", "Documents Sent", "Timeline"].map((tab) => (
            <TabsTrigger key={tab} value={tab}>
              {tab}
              {tab === "Emails" && unreadCount > 0 ? (
                <span className="ml-1.5 rounded-full bg-sky-400/20 px-1.5 text-[10px] font-mono text-sky-300">{unreadCount}</span>
              ) : null}
              {tab === "Publications" && detail.papers.length > 0 ? (
                <span className="ml-1.5 rounded-full bg-cyan-400/20 px-1.5 text-[10px] font-mono text-cyan-300">{detail.papers.length}</span>
              ) : null}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* ── Overview Tab (spec §11.5) ── */}
        <TabsContent value="Overview">
          <div className="mb-5 grid gap-3 md:grid-cols-4">
            <OverviewMetric icon={BookOpen} label="Publications" value={detail.papers.length} />
            <OverviewMetric icon={MessageSquare} label="Email conversations" value={conversations.length} />
            <OverviewMetric icon={FolderKanban} label="Applications" value={detail.folders.length} />
            <OverviewMetric icon={FileText} label="Documents" value={detail.documents.length} />
          </div>
          <div className="grid gap-5 xl:grid-cols-3">
            {/* Left: Bio & Research */}
            <Card className="xl:col-span-2">
              <CardHeader>
                <CardTitle>Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-text-secondary">
                {/* Biography */}
                <div>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-slate-500">Biography</div>
                  <p className="leading-relaxed">{professor.biography || "No biography saved."}</p>
                </div>

                {/* Research Interests */}
                <div className="rounded-md border border-border bg-slate-950/30 p-3">
                  <div className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-500">Research Interests</div>
                  {professor.researchInterests ? (
                    <div className="flex flex-wrap gap-2">
                      {professor.researchInterests.split(/[,;·]/).map((interest) => {
                        const trimmed = interest.trim();
                        return trimmed ? (
                          <span key={trimmed} className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2.5 py-1 text-xs text-cyan-200">
                            {trimmed}
                          </span>
                        ) : null;
                      })}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-500">Not recorded</span>
                  )}
                </div>

                {/* Personal Notes */}
                {professor.personalNotes ? (
                  <div className="rounded-md border border-amber-400/20 bg-amber-400/5 p-3">
                    <div className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-amber-400/60">Private Notes</div>
                    <p className="whitespace-pre-wrap text-amber-200/80">{professor.personalNotes}</p>
                  </div>
                ) : null}

                <div className="grid gap-3 md:grid-cols-2">
                  <PreviewPanel
                    icon={BookOpen}
                    title="Recent Publications"
                    items={detail.papers.slice(0, 3).map((paper) => ({
                      label: paper.title,
                      meta: [paper.year || "Year unknown", paper.journal || paper.doi || "No source"].filter(Boolean).join(" · "),
                      href: `/papers/${paper.id}`,
                    }))}
                    empty="No publications linked yet."
                  />
                  <PreviewPanel
                    icon={Mail}
                    title="Latest Email"
                    items={latestEmail ? [{
                      label: latestEmail.subject || "No subject",
                      meta: [latestEmail.direction || "email", latestEmail.status || "Saved", formatDate(latestEmail.receivedAt || latestEmail.sentAt || latestEmail.createdAt)].join(" · "),
                      href: `/emails/threads/${latestEmail.threadId || latestEmail.id}`,
                    }] : []}
                    empty="No email history yet."
                  />
                </div>
              </CardContent>
            </Card>

            {/* Right: Contact + Academic Context */}
            <div className="space-y-5">
              <Card>
                <CardHeader>
                  <CardTitle>Contact</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <InfoRow icon={Mail} label="Email" value={professor.email || "Missing"} />
                  <InfoRow icon={Phone} label="Phone" value={professor.phone || "Missing"} />
                  <InfoRow icon={MapPin} label="Office" value={professor.officeLocation || "Missing"} />
                  <InfoRow icon={CalendarClock} label="Last Checked" value={formatDate(professor.lastCheckedAt)} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Links</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {profileLinks.length ? (
                    profileLinks.map((link) => (
                      <a
                        key={`${link.linkType}-${link.url}`}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 rounded-md border border-border bg-slate-950/30 p-2 text-accent-blue hover:border-sky-400/50"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm">{link.label || link.linkType.replace(/_/g, " ")}</span>
                          <span className="block truncate text-[10px] uppercase tracking-wider text-text-secondary">{link.category || "link"}</span>
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    ))
                  ) : (
                    <EmptyPanel message="No links saved." />
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Academic Context</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4 border-b border-border pb-2">
                    <span className="text-text-secondary">Title</span>
                    <span className="text-text-primary">{professor.title || "—"}</span>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-border pb-2">
                    <span className="text-text-secondary">Department</span>
                    <span className="text-text-primary">{professor.departmentName || "—"}</span>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-border pb-2">
                    <span className="text-text-secondary">University</span>
                    {professor.universityId ? (
                      <Link to={`/universities/${professor.universityId}`} className="text-accent-blue hover:underline">
                        {professor.universityName} →
                      </Link>
                    ) : (
                      <span className="text-text-primary">{professor.universityName || "—"}</span>
                    )}
                  </div>

                  {/* Applications mini */}
                  {detail.folders.length > 0 ? (
                    <div className="pt-1">
                      <div className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-500">Applications</div>
                      <div className="flex flex-wrap gap-2">
                        {detail.folders.map((folder) => (
                          <Link
                            key={folder.id}
                            to={`/applications/${folder.id}`}
                            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-slate-800/60 px-2 py-1 text-xs text-text-secondary transition hover:border-sky-400/50 hover:text-sky-300"
                          >
                            <FolderKanban className="h-3 w-3" />
                            {folder.title || folder.programmeName || folder.programName || folder.universityName}
                            {outreachByFolder.get(folder.id)?.outreachStage ? <span className="text-slate-400">· {outreachByFolder.get(folder.id)?.outreachStage}</span> : null}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* ── Publications Tab (spec §11.6) ── */}
        <TabsContent value="Publications">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-accent-cyan" />
                Publications ({detail.papers.length})
              </CardTitle>
              <Button variant="secondary" size="sm" onClick={() => setPaperOpen(true)}>
                <Plus className="h-4 w-4" />
                Add Paper
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {detail.papers.length ? (
                detail.papers.map((paper) => <PaperCard key={paper.id} paper={paper} />)
              ) : (
                <EmptyPanel message="No publications linked to this professor yet." />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Emails Tab (spec §11.7) ── */}
        <TabsContent value="Emails">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-accent-cyan" />
                Email Conversations ({detail.emails.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {detail.emails.length ? (
                conversations.map((conversation) => <EmailConversationCard key={conversation.id} conversation={conversation} professorName={professor.fullName} />)
              ) : (
                <EmptyPanel message="No emails synced for this professor yet. Run Mail Sync to import conversations." />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Applications Tab ── */}
        <TabsContent value="Applications">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FolderKanban className="h-4 w-4 text-accent-blue" />
                Applications ({detail.folders.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {detail.folders.length ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Application</TableHead>
                      <TableHead>Contact stage</TableHead>
                      <TableHead>Reply outcome</TableHead>
                      <TableHead>Follow-up</TableHead>
                      <TableHead>Next Action</TableHead>
                      <TableHead>Related</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {detail.folders.map((folder) => {
                      const outreach = outreachByFolder.get(folder.id);
                      const relatedEmails = detail.emails.filter((email) => email.folderId === folder.id || (outreach?.emailThreadId && email.threadId === outreach.emailThreadId));
                      const relatedDocs = detail.documents.filter((doc) => doc.folderId === folder.id);
                      const latestRelatedEmail = [...relatedEmails].sort((first, second) => (second.receivedAt || second.sentAt || second.createdAt).localeCompare(first.receivedAt || first.sentAt || first.createdAt))[0];
                      return (
                        <TableRow key={folder.id}>
                          <TableCell className="min-w-[220px]">
                            <Link to={`/applications/${folder.id}`} className="font-medium text-text-primary hover:text-accent-blue">
                              {folder.title || folder.programmeName || folder.programName || folder.universityName}
                            </Link>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              <StatusBadge value={folder.status} />
                              <Badge tone={folder.priority === "High" ? "orange" : "blue"}>{folder.priority}</Badge>
                            </div>
                            <div className="mt-1 text-xs text-text-secondary">{folder.universityName} · {formatDate(folder.deadline)}</div>
                          </TableCell>
                          <TableCell>
                            <Select value={outreach?.outreachStage || "Not contacted"} onChange={(event) => void updateProgrammeStage(folder.id, event.target.value)}>
                              {contactStageOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Select value={outreach?.latestOutcome || "Neutral / needs reply"} onChange={(event) => void updateProgrammeOutcome(folder.id, event.target.value)}>
                              {replyOutcomeOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                            </Select>
                            {outreach?.rejectionReason ? <div className="mt-1 text-[10px] text-red-300">{outreach.rejectionReason}</div> : null}
                          </TableCell>
                          <TableCell className="text-xs text-text-secondary">
                            <div>First: {formatDate(outreach?.firstEmailSentAt || "")}</div>
                            <div>Next: {formatDate(outreach?.nextFollowUpDueAt || outreach?.followUp1DueAt || outreach?.followUp2DueAt || "")}</div>
                          </TableCell>
                          <TableCell className="max-w-[220px] truncate text-xs text-text-secondary">{folder.nextAction || "Review next action"}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-2 text-xs">
                              {latestRelatedEmail ? <Link to={`/emails/threads/${latestRelatedEmail.threadId || latestRelatedEmail.id}`} className="rounded-full border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 text-sky-200 hover:border-sky-300">Email</Link> : <span className="rounded-full border border-border bg-slate-950/40 px-2 py-0.5 text-text-secondary">No email</span>}
                              <span className="rounded-full border border-border bg-slate-950/40 px-2 py-0.5 text-text-secondary">{relatedDocs.length} doc{relatedDocs.length === 1 ? "" : "s"}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              <Button variant="ghost" size="sm" onClick={() => void markProgrammeReply(folder.id)}>Reply</Button>
                              <Button variant="ghost" size="sm" onClick={() => void markProgrammePositive(folder.id)}>Positive</Button>
                              <Button variant="ghost" size="sm" onClick={() => void markProgrammeRejected(folder.id)}>Rejected</Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : (
                <EmptyPanel message="No applications linked to this professor." />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Documents Sent Tab (spec §11.8) ── */}
        <TabsContent value="Documents Sent">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-accent-purple" />
                Documents ({detail.documents.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {detail.documents.length ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Document</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Version</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Last Sent</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {detail.documents.map((doc) => (
                      <TableRow key={doc.id}>
                        <TableCell className="font-medium text-text-primary">{doc.baseTitle}</TableCell>
                        <TableCell><Badge tone="purple">{doc.documentType}</Badge></TableCell>
                        <TableCell className="font-mono text-xs">{doc.versionName}</TableCell>
                        <TableCell className="text-xs text-text-secondary">{doc.status}</TableCell>
                        <TableCell className="font-mono text-xs">{doc.lastSentAt ? formatDate(doc.lastSentAt) : "Not sent"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <EmptyPanel message="No documents linked to this professor yet." />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Timeline Tab (spec §11.9) ── */}
        <TabsContent value="Timeline">
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              {detail.timeline.length ? (
                <div className="relative space-y-0 border-l-2 border-border pl-6">
                  {detail.timeline.map((event) => (
                    <TimelineItem key={event.id} event={event} />
                  ))}
                </div>
              ) : (
                <EmptyPanel message="No timeline events recorded yet." />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog
        open={paperOpen}
        onOpenChange={setPaperOpen}
        title="Add Publication"
        maxWidthClassName="max-w-4xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPaperOpen(false)}>Cancel</Button>
            <Button disabled={!paperForm.title?.trim()} onClick={() => void saveProfessorPaper()}>Save Paper</Button>
          </>
        }
      >
        <div className="grid gap-3 md:grid-cols-2">
          <label className="md:col-span-2">
            <span className="mb-1 block text-xs font-medium text-text-secondary">Title</span>
            <Input value={paperForm.title ?? ""} onChange={(event) => setPaperForm((current) => ({ ...current, title: event.target.value }))} />
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-text-secondary">Authors</span>
            <Input value={paperForm.authors ?? ""} onChange={(event) => setPaperForm((current) => ({ ...current, authors: event.target.value }))} />
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-text-secondary">Year</span>
            <Input type="number" value={String(paperForm.year ?? 0)} onChange={(event) => setPaperForm((current) => ({ ...current, year: Number(event.target.value) }))} />
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-text-secondary">Journal / Venue</span>
            <Input value={paperForm.journal ?? ""} onChange={(event) => setPaperForm((current) => ({ ...current, journal: event.target.value }))} />
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-text-secondary">DOI</span>
            <Input value={paperForm.doi ?? ""} onChange={(event) => setPaperForm((current) => ({ ...current, doi: event.target.value }))} />
            <PublicationDoiAutofill value={paperForm} onChange={setPaperForm} className="mt-1 flex items-center gap-2 text-xs text-text-secondary" />
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-text-secondary">URL</span>
            <Input value={paperForm.url ?? ""} onChange={(event) => setPaperForm((current) => ({ ...current, url: event.target.value }))} />
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-text-secondary">Read Status</span>
            <Select value={paperForm.readStatus ?? "To read"} onChange={(event) => setPaperForm((current) => ({ ...current, readStatus: event.target.value }))}>
              {["To read", "Reading", "Read", "Reviewed", "Skimmed"].map((option) => <option key={option} value={option}>{option}</option>)}
            </Select>
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-text-secondary">Relevance Score</span>
            <Input type="number" value={String(paperForm.relevanceScore ?? 0)} onChange={(event) => setPaperForm((current) => ({ ...current, relevanceScore: Number(event.target.value) }))} />
          </label>
          <label className="flex items-center gap-2 pt-6 text-sm text-text-secondary">
            <input
              type="checkbox"
              checked={Boolean(paperForm.useInEmail)}
              onChange={(event) => setPaperForm((current) => ({ ...current, useInEmail: event.target.checked }))}
            />
            Use in email
          </label>
          <label className="md:col-span-2">
            <span className="mb-1 block text-xs font-medium text-text-secondary">Abstract</span>
            <Textarea value={paperForm.abstract ?? ""} onChange={(event) => setPaperForm((current) => ({ ...current, abstract: event.target.value }))} />
          </label>
          <label className="md:col-span-2">
            <span className="mb-1 block text-xs font-medium text-text-secondary">Notes</span>
            <Textarea value={paperForm.userNotes ?? ""} onChange={(event) => setPaperForm((current) => ({ ...current, userNotes: event.target.value }))} />
          </label>
        </div>
      </Dialog>
    </div>
  );
}
