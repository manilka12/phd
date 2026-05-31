import * as React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  Brain,
  BriefcaseBusiness,
  CalendarClock,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  Link as LinkIcon,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Send,
  Sparkles,
  Star,
  UserRound,
} from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FitScoreBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { PaperBasicsForm } from "@/components/shared/PaperBasicsForm";
import { api } from "@/lib/api";
import { isUnreadInboundEmail } from "@/lib/email";
import { contactStageOptions, replyOutcomeOptions } from "@/lib/options";
import { formatDate } from "@/lib/utils";
import type { ApplicationFolder, EmailRecord, OpportunityProfessor, ProfessorDetail, PublicationInput } from "@/lib/types";
import { imageSrc, initials } from "./professor-detail/helpers";
import { groupEmailConversations, type EmailConversation } from "./professor-detail/ProfessorDetailPanels";

const tabs = ["Overview", "Publications", "Emails", "Applications", "Documents Sent", "Timeline"];

export function ProfessorDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = React.useState<ProfessorDetail | null>(null);
  const [photoFailed, setPhotoFailed] = React.useState(false);
  const [paperOpen, setPaperOpen] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState("Overview");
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

  const unreadCount = detail.emails.filter(isUnreadInboundEmail).length;
  const conversations = groupEmailConversations(detail.emails);
  const outreachByFolder = new Map((detail.opportunityOutreach ?? []).map((item) => [item.folderId, item]));
  const latestEmail = [...detail.emails].sort((first, second) =>
    (second.receivedAt || second.sentAt || second.createdAt).localeCompare(first.receivedAt || first.sentAt || first.createdAt),
  )[0];
  const primaryOutreach = detail.opportunityOutreach[0];
  const primaryFolder = detail.folders[0];

  async function saveProfessorPaper() {
    if (!paperForm.title?.trim()) {
      return;
    }
    const created = await api.createPublication({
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
      userNotes: "",
    });
    setPaperOpen(false);
    refresh();
    navigate(`/papers/${created.id}`);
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
    <div className="min-h-full bg-[#020617] p-5 text-text-primary">
      <div className="mx-auto max-w-[1540px] space-y-6">
        <section className="overflow-hidden rounded-[2rem] border border-slate-800 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_32%),radial-gradient(circle_at_82%_18%,rgba(139,92,246,0.16),transparent_30%),linear-gradient(135deg,rgba(15,23,42,0.98),rgba(2,6,23,0.98))] shadow-2xl shadow-black/30">
          <div className="grid gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div>
              <Link to="/professors" className="mb-5 inline-flex text-xs font-bold uppercase tracking-[0.22em] text-cyan-300/75 hover:text-cyan-200">
                Professors / Supervisor dossier
              </Link>
              <div className="flex flex-wrap items-start gap-5">
                <div className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-3xl border border-cyan-400/25 bg-gradient-to-br from-violet-500/35 to-cyan-500/35 shadow-[0_0_40px_rgba(34,211,238,0.12)]">
                  {photo && !photoFailed ? (
                    <img src={photo} alt="" className="h-full w-full object-cover" onError={() => setPhotoFailed(true)} />
                  ) : (
                    <span className="text-3xl font-bold text-white">{initials(professor.fullName)}</span>
                  )}
                  <div className="absolute -bottom-2 -right-2 rounded-2xl border border-amber-400/20 bg-slate-950 px-2 py-1 text-xs font-bold text-amber-200">
                    {professor.fitScore}%
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="break-words text-4xl font-semibold tracking-tight text-white">{professor.fullName}</h1>
                    <Badge tone={toneForStatus(primaryOutreach?.outreachStage || professor.outreachStatus)}>{primaryOutreach?.outreachStage || professor.outreachStatus || "No outreach"}</Badge>
                  </div>
                  <p className="mt-2 text-base text-slate-300">
                    {professor.title || "Professor"}{professor.departmentName ? ` · ${professor.departmentName}` : ""}
                  </p>
                  {professor.universityName ? (
                    <Link to={professor.universityId ? `/universities/${professor.universityId}` : "#"} className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-cyan-300 hover:underline">
                      <GraduationCap className="h-4 w-4" />
                      {professor.universityName}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : null}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <FitScoreBadge value={professor.fitScore} />
                    <Badge tone={toneForStatus(primaryOutreach?.outreachStage || professor.outreachStatus)}>{primaryOutreach?.outreachStage || professor.outreachStatus || "No outreach"}</Badge>
                    <Badge tone={toneForStatus(professor.supervisionStatus)}>{professor.supervisionStatus || "Supervision unknown"}</Badge>
                    <Badge tone={toneForStatus(professor.fundingStatus)}>{professor.fundingStatus || "Funding unknown"}</Badge>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                    <span className="inline-flex items-center gap-2 font-mono text-slate-200">
                      <Mail className="h-4 w-4 text-cyan-300" />
                      {professor.email || "No email"}
                    </span>
                    <span className="text-slate-500">Last checked {formatDate(professor.lastCheckedAt)}</span>
                    {unreadCount ? <Badge tone="cyan">{unreadCount} unread</Badge> : null}
                  </div>
                  {profileLinks.length ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {profileLinks.map((link) => (
                        <a key={`${link.linkType}-${link.url}`} href={link.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/45 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-200">
                          <LinkIcon className="h-3.5 w-3.5" />
                          {link.label || link.linkType.replace(/_/g, " ")}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-cyan-400/15 bg-slate-950/45 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                <Sparkles className="h-4 w-4 text-cyan-300" />
                Next best action
              </div>
              <div className="rounded-2xl border border-violet-400/20 bg-violet-400/[0.07] p-4">
                <div className="text-sm font-semibold text-violet-100">{primaryOutreach?.outreachStage || "No outreach"} - decision needed</div>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  {primaryFolder?.nextAction || "Review supervisor fit and decide the next outreach step."}
                </p>
                <div className="mt-3 text-xs text-slate-500">Next follow-up: {formatDate(primaryOutreach?.nextFollowUpDueAt || primaryFolder?.deadline)}</div>
              </div>
              <div className="mt-4 grid gap-2">
                {primaryFolder ? (
                  <>
                    <Button className="w-full" onClick={() => void markProgrammeReply(primaryFolder.id)}>
                      <Send className="h-4 w-4" />
                      Mark reply received
                    </Button>
                    <Button variant="secondary" className="w-full" onClick={() => setPaperOpen(true)}>
                      <BookOpen className="h-4 w-4" />
                      Add paper
                    </Button>
                    <Button variant="secondary" className="w-full" onClick={() => navigate(`/applications/${primaryFolder.id}`)}>
                      <FolderKanban className="h-4 w-4" />
                      Open application
                    </Button>
                  </>
                ) : (
                  <Button variant="secondary" className="w-full" onClick={() => setPaperOpen(true)}>
                    <BookOpen className="h-4 w-4" />
                    Add paper
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>

        <Tabs defaultValue="Overview" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="sticky top-0 z-20 -mx-2 overflow-x-auto border-b border-slate-800 bg-[#020617]/90 px-2 py-3 backdrop-blur">
            {tabs.map((tab) => {
              const count = tab === "Publications" ? detail.papers.length : tab === "Emails" ? conversations.length : tab === "Applications" ? detail.folders.length : tab === "Documents Sent" ? detail.documents.length : 0;
              return (
                <TabsTrigger key={tab} value={tab} className="rounded-xl border-b-0 px-3 py-2 data-[state=active]:bg-cyan-400/10">
                  {tab}
                  {count ? <span className="ml-2 rounded-full bg-cyan-400/15 px-1.5 text-[10px] text-cyan-200">{count}</span> : null}
                </TabsTrigger>
              );
            })}
          </TabsList>

          <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_330px]">
            <div className="min-w-0">
              <TabsContent value="Overview">
                <div className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <MetricCard icon={BookOpen} label="Publications" value={detail.papers.length} note="Linked papers" />
                    <MetricCard icon={MessageSquare} label="Email conversations" value={conversations.length} tone="purple" note={`${detail.emails.length} total messages`} />
                    <MetricCard icon={FolderKanban} label="Applications" value={detail.folders.length} tone="amber" note="Active opportunities" />
                    <MetricCard icon={FileText} label="Documents" value={detail.documents.length} note="Sent documents" />
                  </div>
                  <ApplicationRoadmap folder={primaryFolder} outreach={primaryOutreach} paperCount={detail.papers.length} documentCount={detail.documents.length} />
                  <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_430px]">
                    <ResearchNotebook professor={professor} />
                    <ScoreCard detail={detail} />
                  </div>
                  <EvidenceStream detail={detail} latestEmail={latestEmail} />
                </div>
              </TabsContent>

              <TabsContent value="Publications">
                <PanelShell title={`Publications (${detail.papers.length})`} icon={BookOpen} action={<Button variant="secondary" onClick={() => setPaperOpen(true)}><Plus className="h-4 w-4" /> Add Paper</Button>}>
                  {detail.papers.length ? (
                    <div className="space-y-4">
                      {detail.papers.map((paper) => (
                        <Link key={paper.id} to={`/papers/${paper.id}`} className="block rounded-2xl border border-slate-800 bg-slate-950/45 p-5 transition hover:border-cyan-400/40">
                          <div className="font-semibold text-white">{paper.title}</div>
                          <div className="mt-2 text-sm text-slate-400">{paper.authors || "Unknown authors"}{paper.journal ? ` · ${paper.journal}` : ""}{paper.year ? ` · ${paper.year}` : ""}</div>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <Badge tone="cyan">{paper.readStatus || "To read"}</Badge>
                            <Badge tone="orange">Relevance {paper.relevanceScore || 0}</Badge>
                            {paper.doi ? <Badge tone="gray">DOI</Badge> : null}
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <EmptyState icon={BookOpen} title="No publications linked" body="Add papers that support this professor fit or outreach angle." />
                  )}
                </PanelShell>
              </TabsContent>

              <TabsContent value="Emails">
                <PanelShell title={`Email Conversations (${conversations.length})`} icon={Mail}>
                  {conversations.length ? (
                    <div className="space-y-4">
                      {conversations.map((conversation) => <ConversationCard key={conversation.id} conversation={conversation} professorName={professor.fullName} />)}
                    </div>
                  ) : (
                    <EmptyState icon={Mail} title="No email history" body="Run Mail Sync or record a manual email to connect conversations with this professor." />
                  )}
                </PanelShell>
              </TabsContent>

              <TabsContent value="Applications">
                <PanelShell title={`Applications (${detail.folders.length})`} icon={FolderKanban}>
                  {detail.folders.length ? (
                    <div className="space-y-4">
                      {detail.folders.map((folder) => {
                        const outreach = outreachByFolder.get(folder.id);
                        return (
                          <div key={folder.id} className="rounded-2xl border border-slate-800 bg-slate-950/45 p-5">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                              <div>
                                <Link to={`/applications/${folder.id}`} className="font-semibold text-white hover:text-cyan-200">{folder.title || folder.programmeName || folder.programName || folder.universityName}</Link>
                                <div className="mt-1 text-sm text-slate-400">{folder.universityName} · {folder.programmeName || folder.programName || "Programme not set"}</div>
                                <div className="mt-3 flex flex-wrap gap-2">
                                  <StatusBadge value={folder.status} />
                                  <Badge tone={folder.priority === "High" ? "orange" : "blue"}>{folder.priority || "Medium"}</Badge>
                                  <Badge tone={toneForStatus(outreach?.outreachStage)}>{outreach?.outreachStage || "Not contacted"}</Badge>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <Button variant="secondary" size="sm" onClick={() => void markProgrammeReply(folder.id)}>Reply</Button>
                                <Button variant="secondary" size="sm" onClick={() => void markProgrammePositive(folder.id)}>Positive</Button>
                                <Button variant="secondary" size="sm" onClick={() => void markProgrammeRejected(folder.id)}>Rejected</Button>
                              </div>
                            </div>
                            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                              <label>
                                <span className="mb-1 block text-xs text-text-secondary">Contact stage</span>
                                <Select value={outreach?.outreachStage || "Not contacted"} onChange={(event) => void updateProgrammeStage(folder.id, event.target.value)}>
                                  {contactStageOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                                </Select>
                              </label>
                              <label>
                                <span className="mb-1 block text-xs text-text-secondary">Reply outcome</span>
                                <Select value={outreach?.latestOutcome || "Neutral / needs reply"} onChange={(event) => void updateProgrammeOutcome(folder.id, event.target.value)}>
                                  {replyOutcomeOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                                </Select>
                              </label>
                              <RoadmapStep title="Follow-up" value={formatDate(outreach?.nextFollowUpDueAt || folder.deadline)} />
                              <RoadmapStep title="Next action" value={folder.nextAction || "Review next action"} tone="cyan" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <EmptyState icon={FolderKanban} title="No applications linked" body="Link this professor to an application to track outreach and decisions." />
                  )}
                </PanelShell>
              </TabsContent>

              <TabsContent value="Documents Sent">
                <PanelShell title={`Documents (${detail.documents.length})`} icon={FileText}>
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
                    <EmptyState icon={FileText} title="No documents linked" body="When CV, SOP, proposals, or PDFs are sent to this professor, they appear here." />
                  )}
                </PanelShell>
              </TabsContent>

              <TabsContent value="Timeline">
                <PanelShell title="Timeline" icon={CalendarClock}>
                  {detail.timeline.length ? (
                    <div className="relative ml-3 space-y-7 border-l border-slate-700 pl-7">
                      {detail.timeline.map((event, index) => (
                        <div key={event.id} className="relative">
                          <div className={`absolute -left-[35px] top-1 h-3 w-3 rounded-full ${index < 2 ? "bg-cyan-300" : "bg-violet-300"}`} />
                          <div className="font-semibold text-white">{event.title}</div>
                          <div className="mt-1 text-sm text-slate-400">{event.description}</div>
                          <div className="mt-1 font-mono text-xs text-slate-500">{formatDate(event.occurredAt)}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState icon={CalendarClock} title="No timeline events" body="Profile edits, emails, and linked applications will appear here." />
                  )}
                </PanelShell>
              </TabsContent>
            </div>

            <RightSidebar detail={detail} />
          </div>
        </Tabs>
      </div>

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
        <PaperBasicsForm form={paperForm} setForm={setPaperForm} professors={[professor]} />
      </Dialog>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, tone = "cyan", note }: { icon: React.ComponentType<{ className?: string }>; label: string; value: React.ReactNode; tone?: "cyan" | "purple" | "amber"; note?: string }) {
  const color = tone === "purple" ? "text-violet-300 bg-violet-400/10 border-violet-400/20" : tone === "amber" ? "text-amber-300 bg-amber-400/10 border-amber-400/20" : "text-cyan-300 bg-cyan-400/10 border-cyan-400/20";
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/45 p-4">
      <div className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-2xl border ${color}`}><Icon className="h-5 w-5" /></div>
      <div className="text-3xl font-semibold text-white">{value}</div>
      <div className="mt-1 text-sm text-slate-400">{label}</div>
      {note ? <div className="mt-3 text-xs text-slate-500">{note}</div> : null}
    </div>
  );
}

function ApplicationRoadmap({ folder, outreach, paperCount, documentCount }: { folder?: ApplicationFolder; outreach?: OpportunityProfessor; paperCount: number; documentCount: number }) {
  return (
    <section className="rounded-[2rem] border border-slate-800 bg-slate-900/45 p-5 shadow-xl shadow-black/25">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-white">Application roadmap</div>
          <div className="mt-1 text-xs text-slate-500">ApplicationFolder + OpportunityProfessor data</div>
        </div>
        <Badge tone={toneForStatus(folder?.status)}>{folder?.status || "No linked application"}</Badge>
      </div>
      <div className="grid gap-3 lg:grid-cols-4">
        <RoadmapStep title="1. Contact" value={outreach?.outreachStage || "Not contacted"} tone="purple" active />
        <RoadmapStep title="2. Outcome" value={outreach?.latestOutcome || "Not recorded"} tone="amber" active />
        <RoadmapStep title="3. Evidence" value={`${paperCount} paper · ${documentCount} docs`} />
        <RoadmapStep title="4. Next action" value={folder?.nextAction || "Review"} tone="cyan" />
      </div>
    </section>
  );
}

function RoadmapStep({ title, value, active, tone = "slate" }: { title: string; value: string; active?: boolean; tone?: "purple" | "amber" | "cyan" | "slate" }) {
  const color = tone === "purple" ? "border-violet-400/30 bg-violet-400/10 text-violet-100" : tone === "amber" ? "border-amber-400/30 bg-amber-400/10 text-amber-100" : tone === "cyan" ? "border-cyan-400/30 bg-cyan-400/10 text-cyan-100" : "border-slate-700 bg-slate-950/45 text-slate-300";
  return (
    <div className={`rounded-2xl border p-4 ${color}`}>
      <div className="text-xs uppercase tracking-wide opacity-60">{title}</div>
      <div className="mt-2 line-clamp-2 font-semibold">{value}</div>
      {active ? <div className="mt-3 h-1 rounded-full bg-current opacity-60" /> : null}
    </div>
  );
}

function ResearchNotebook({ professor }: { professor: ProfessorDetail["professor"] }) {
  return (
    <section className="overflow-hidden rounded-[2rem] border border-amber-400/15 bg-[#0b141e] shadow-xl shadow-black/25">
      <div className="h-[2px] bg-gradient-to-r from-amber-400 via-amber-300/50 to-transparent" />
      <div className="p-6">
        <div className="mb-5 flex items-center gap-4">
          <div className="h-px flex-1 bg-amber-400/20" />
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-amber-300/55">Supervisor Research Notebook</div>
          <div className="h-px flex-1 bg-amber-400/20" />
        </div>
        <DossierSection roman="I" label="Biography">{professor.biography || "No biography saved."}</DossierSection>
        <DossierSection roman="II" label="Research interests">
          <div className="flex flex-wrap gap-2">
            {splitInterests(professor.researchInterests).length ? splitInterests(professor.researchInterests).map((interest) => (
              <span key={interest} className="rounded-md border border-amber-400/25 bg-amber-400/10 px-2 py-1 font-mono text-[11px] text-amber-300">{interest}</span>
            )) : <span>Not recorded.</span>}
          </div>
        </DossierSection>
        <DossierSection roman="III" label="Why this professor matters">Connect this professor to linked applications, papers, reply status, funding possibility, and supervision fit.</DossierSection>
        <DossierSection roman="IV" label="Private notes">{professor.personalNotes || "No private notes saved."}</DossierSection>
      </div>
    </section>
  );
}

function DossierSection({ roman, label, children }: { roman: string; label: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-white/[0.055] py-4 last:border-b-0">
      <header className="mb-2 flex items-baseline gap-3">
        <span className="min-w-6 font-serif text-[11px] text-amber-300/50">{roman}</span>
        <h3 className="m-0 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">{label}</h3>
      </header>
      <div className="border-l-2 border-transparent pl-7 transition-colors hover:border-amber-400/35">
        <div className="text-[14px] leading-[1.9] text-slate-200">{children}</div>
      </div>
    </section>
  );
}

function ScoreCard({ detail }: { detail: ProfessorDetail }) {
  const p = detail.professor;
  const rows = [
    ["Research match", p.researchInterests ? "Recorded" : "Missing", p.researchInterests ? 45 : 0],
    ["Outreach status", detail.opportunityOutreach[0]?.outreachStage || "Missing", detail.opportunityOutreach[0]?.outreachStage ? 70 : 0],
    ["Funding clarity", p.fundingStatus || "Unknown", p.fundingStatus?.toLowerCase().includes("unknown") ? 15 : 60],
    ["Supervision clarity", p.supervisionStatus || "Unknown", p.supervisionStatus?.toLowerCase().includes("unknown") ? 15 : 60],
  ] as const;
  return (
    <section className="rounded-[2rem] border border-amber-400/15 bg-[#0b141e] p-5 shadow-xl shadow-black/25">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-white">Supervisor fit scorecard</div>
          <div className="mt-1 text-xs text-slate-500">Calculated from existing profile + outreach fields</div>
        </div>
        <Star className="h-5 w-5 text-amber-300/60" />
      </div>
      <div className="flex justify-center py-2">
        <div className="flex h-36 w-36 items-center justify-center rounded-full border border-amber-400/20 bg-amber-400/[0.045] shadow-inner">
          <div className="text-center">
            <div className="text-4xl font-semibold text-amber-200">{p.fitScore}%</div>
            <div className="mt-1 text-xs uppercase tracking-widest text-amber-300/50">fit</div>
          </div>
        </div>
      </div>
      <div className="mt-4 space-y-3">
        {rows.map(([label, value, width]) => (
          <div key={label}>
            <div className="mb-1 flex justify-between gap-4 text-xs">
              <span className="text-slate-400">{label}</span>
              <span className="truncate text-slate-300">{value}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-800"><div className="h-2 rounded-full bg-gradient-to-r from-amber-400 to-cyan-300" style={{ width: `${width}%` }} /></div>
          </div>
        ))}
      </div>
    </section>
  );
}

function EvidenceStream({ detail, latestEmail }: { detail: ProfessorDetail; latestEmail?: EmailRecord }) {
  return (
    <section className="rounded-[2rem] border border-slate-800 bg-slate-900/45 p-5 shadow-xl shadow-black/25">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-white">Evidence stream</div>
          <div className="mt-1 text-xs text-slate-500">Papers, emails, documents, and timeline in one feed</div>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <EvidenceCard icon={BookOpen} title="Recent publication" subtitle={detail.papers[0]?.title || "No paper"} meta={detail.papers[0] ? `${detail.papers[0].journal || "No journal"} · ${detail.papers[0].year || "No year"}` : "Add paper"} tone="cyan" />
        <EvidenceCard icon={Mail} title="Latest email" subtitle={latestEmail?.subject || "No email"} meta={latestEmail ? `${latestEmail.direction || "email"} · ${formatDate(latestEmail.receivedAt || latestEmail.sentAt || latestEmail.createdAt)}` : "No email history"} tone="purple" />
        <EvidenceCard icon={FileText} title="Documents sent" subtitle={detail.documents.length ? `${detail.documents.length} documents linked` : "No documents linked yet"} meta="Prepare CV / SOP before next contact" tone="amber" />
        <EvidenceCard icon={CalendarClock} title="Timeline" subtitle={detail.timeline[0]?.title || "No timeline"} meta={formatDate(detail.timeline[0]?.occurredAt)} tone="cyan" />
      </div>
    </section>
  );
}

function EvidenceCard({ icon: Icon, title, subtitle, meta, tone }: { icon: React.ComponentType<{ className?: string }>; title: string; subtitle: string; meta: string; tone: "cyan" | "purple" | "amber" }) {
  const color = tone === "purple" ? "text-violet-300 bg-violet-400/10 border-violet-400/20" : tone === "amber" ? "text-amber-300 bg-amber-400/10 border-amber-400/20" : "text-cyan-300 bg-cyan-400/10 border-cyan-400/20";
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/45 p-4">
      <div className="flex gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border ${color}`}><Icon className="h-5 w-5" /></div>
        <div className="min-w-0">
          <div className="font-semibold text-white">{title}</div>
          <div className="mt-1 line-clamp-2 text-sm text-slate-300">{subtitle}</div>
          <div className="mt-2 text-xs text-slate-500">{meta}</div>
        </div>
      </div>
    </div>
  );
}

function ConversationCard({ conversation, professorName }: { conversation: EmailConversation; professorName: string }) {
  const latest = conversation.latest;
  const first = conversation.messages[0];
  const isInbound = latest.direction === "inbound";
  const senderLabel = latest.senderEmail || (isInbound ? professorName : "You");
  const recipientLabel = latest.recipientEmails || (isInbound ? "You" : professorName);
  return (
    <Link to={`/emails/threads/${conversation.id}`} className={`block rounded-2xl border p-5 transition hover:border-violet-300/60 ${conversation.unreadCount ? "border-cyan-400/40 bg-cyan-400/[0.055]" : "border-violet-400/30 bg-violet-400/[0.045]"}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="font-semibold text-white">{conversation.subject}</div>
          <div className="mt-1 text-sm text-slate-400">{senderLabel}{" -> "}{recipientLabel}</div>
        </div>
        <Badge tone={conversation.unreadCount ? "cyan" : "purple"}>{conversation.messages.length} messages</Badge>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {[first, latest].filter(Boolean).slice(0, 2).map((email) => (
          <div key={email.id} className="rounded-xl border border-slate-800 bg-slate-950/55 p-3">
            <div className="text-xs font-semibold text-slate-300">{email.direction === "inbound" ? "Received" : "Sent"} <span className="ml-2 font-mono text-slate-500">{formatDate(email.receivedAt || email.sentAt || email.createdAt)}</span></div>
            <div className="mt-2 line-clamp-3 text-sm leading-6 text-slate-300">{email.body || email.snippet || "No body saved."}</div>
          </div>
        ))}
      </div>
    </Link>
  );
}

function RightSidebar({ detail }: { detail: ProfessorDetail }) {
  const p = detail.professor;
  return (
    <aside className="hidden 2xl:block">
      <div className="sticky top-20 space-y-4">
        <SideCard title="Contact">
          <Info icon={Mail} label="Email" value={p.email || "Missing"} />
          <Info icon={Phone} label="Phone" value={p.phone || "Missing"} />
          <Info icon={MapPin} label="Office" value={p.officeLocation || "Missing"} />
          <Info icon={CalendarClock} label="Last checked" value={formatDate(p.lastCheckedAt)} />
        </SideCard>
        <SideCard title="Academic context">
          <Info icon={GraduationCap} label="Title" value={p.title || "Missing"} />
          <Info icon={Brain} label="Department" value={p.departmentName || "-"} />
          <Info icon={GraduationCap} label="University" value={p.universityName || "Missing"} cyan />
          <Info icon={BriefcaseBusiness} label="Application" value={detail.folders[0]?.title || "None"} />
        </SideCard>
        <section className="rounded-2xl border border-violet-400/15 bg-violet-400/[0.04] p-4 shadow-xl shadow-black/25">
          <h3 className="text-sm font-semibold text-white">Outreach health</h3>
          <div className="mt-4 rounded-2xl border border-violet-400/20 bg-violet-400/[0.06] p-3">
            <div className="text-sm font-semibold text-violet-100">{detail.opportunityOutreach[0]?.outreachStage || "No outreach"}</div>
            <div className="mt-1 text-xs leading-5 text-slate-400">Use this page to decide the next reply or application action.</div>
          </div>
        </section>
      </div>
    </aside>
  );
}

function SideCard({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 shadow-xl shadow-black/25"><h3 className="text-sm font-semibold text-white">{title}</h3><div className="mt-4 space-y-3">{children}</div></section>;
}

function Info({ icon: Icon, label, value, cyan }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; cyan?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3 last:border-b-0 last:pb-0">
      <span className="inline-flex items-center gap-2 text-sm text-slate-400"><Icon className="h-4 w-4" /> {label}</span>
      <span className={`text-right text-sm ${cyan ? "text-cyan-300" : "text-slate-100"}`}>{value}</span>
    </div>
  );
}

function PanelShell({ title, icon: Icon, action, children }: { title: string; icon: React.ComponentType<{ className?: string }>; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-[2rem] border border-slate-800 bg-slate-900/45 p-5 shadow-xl shadow-black/25">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-lg font-semibold text-white"><Icon className="h-5 w-5 text-cyan-300" /> {title}</div>
        {action}
      </div>
      {children}
    </section>
  );
}

function EmptyState({ icon: Icon, title, body }: { icon: React.ComponentType<{ className?: string }>; title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/35 p-8 text-center">
      <Icon className="mx-auto h-8 w-8 text-slate-600" />
      <div className="mt-3 font-semibold text-slate-200">{title}</div>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{body}</p>
    </div>
  );
}

function toneForStatus(value = ""): BadgeProps["tone"] {
  const v = value.toLowerCase();
  if (v.includes("positive") || v.includes("asked") || v.includes("meeting")) return "green";
  if (v.includes("reject") || v.includes("negative") || v.includes("no response")) return "red";
  if (v.includes("reply") || v.includes("funding")) return "purple";
  if (v.includes("unknown") || v.includes("not contacted")) return "cyan";
  if (v.includes("wait") || v.includes("deadline") || v.includes("next")) return "orange";
  return "gray";
}

function splitInterests(value: string) {
  return value
    ? value.split(/[,;·]/).map((item) => item.trim()).filter(Boolean)
    : [];
}
