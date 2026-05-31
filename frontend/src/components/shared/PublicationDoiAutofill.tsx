import * as React from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { PublicationInput } from "@/lib/types";

export function normalizeDoi(value?: string) {
  let next = (value ?? "").trim().replace(/\s+/g, "");
  if (!next) return "";
  next = next.replace(/^doi:/i, "");
  next = next.replace(/^(https?:\/\/)?(dx\.)?doi\.org\//i, "");
  return /^10\..+\/.+$/i.test(next) ? next : "";
}

export function stripPublicationHtml(value?: string) {
  const next = (value ?? "").replace(/<[^>]*>/g, " ");
  const textarea = document.createElement("textarea");
  textarea.innerHTML = next;
  return textarea.value.replace(/\s+/g, " ").trim();
}

export function mergePublicationMetadata(current: PublicationInput, metadata: PublicationInput): PublicationInput {
  return {
    ...current,
    title: current.title?.trim() ? stripPublicationHtml(current.title) : stripPublicationHtml(metadata.title) || current.title,
    abstract: current.abstract?.trim() ? stripPublicationHtml(current.abstract) : stripPublicationHtml(metadata.abstract) || current.abstract,
    year: current.year && current.year > 0 ? current.year : metadata.year ?? current.year,
    journal: current.journal?.trim() ? stripPublicationHtml(current.journal) : stripPublicationHtml(metadata.journal) || current.journal,
    conference: current.conference?.trim() ? stripPublicationHtml(current.conference) : stripPublicationHtml(metadata.conference) || current.conference,
    publisher: current.publisher?.trim() ? stripPublicationHtml(current.publisher) : stripPublicationHtml(metadata.publisher) || current.publisher,
    doi: current.doi?.trim() ? normalizeDoi(current.doi) || current.doi : metadata.doi ?? current.doi,
    url: current.url?.trim() ? current.url : metadata.url ?? current.url,
    authors: current.authors?.trim() ? current.authors : metadata.authors ?? current.authors,
    keywords: current.keywords?.trim() ? current.keywords : metadata.keywords ?? current.keywords,
    source: current.source?.trim() ? current.source : metadata.source ?? current.source,
    readStatus: current.readStatus?.trim() ? current.readStatus : metadata.readStatus ?? current.readStatus,
  };
}

type PublicationDoiAutofillProps = {
  value: PublicationInput;
  onChange: (next: PublicationInput) => void;
  auto?: boolean;
  className?: string;
};

export function PublicationDoiAutofill({ value, onChange, auto = true, className }: PublicationDoiAutofillProps) {
  const [status, setStatus] = React.useState<"idle" | "loading" | "done" | "error">("idle");
  const lastFetched = React.useRef("");
  const doi = normalizeDoi(value.doi);
  const needsMetadata = Boolean(doi && (!value.title?.trim() || !value.authors?.trim() || !value.year));

  const fetchMetadata = React.useCallback(async () => {
    if (!doi || lastFetched.current === doi) return;
    setStatus("loading");
    try {
      const metadata = await api.fetchPublicationMetadata(doi);
      if (metadata.title?.trim()) {
        onChange(mergePublicationMetadata(value, metadata));
        lastFetched.current = doi;
        setStatus("done");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }, [doi, onChange, value]);

  React.useEffect(() => {
    if (!auto || !needsMetadata) return;
    const timer = window.setTimeout(() => void fetchMetadata(), 700);
    return () => window.clearTimeout(timer);
  }, [auto, fetchMetadata, needsMetadata]);

  if (!doi) {
    return null;
  }

  return (
    <div className={className ?? "flex items-center gap-2 text-xs text-text-secondary"}>
      <Button type="button" variant="ghost" size="sm" onClick={() => void fetchMetadata()} disabled={status === "loading"}>
        <RefreshCw className={status === "loading" ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} />
        DOI
      </Button>
      {status === "done" ? <span className="text-emerald-300">metadata added</span> : null}
      {status === "error" ? <span className="text-amber-300">metadata unavailable</span> : null}
    </div>
  );
}
