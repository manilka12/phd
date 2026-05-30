import { Badge, type BadgeProps } from "@/components/ui/badge";

const toneMap: Record<string, BadgeProps["tone"]> = {
  idea: "gray",
  researching: "blue",
  "researching university": "blue",
  "researching professors": "blue",
  "reading papers": "cyan",
  "preparing documents": "purple",
  "email drafted": "purple",
  "professor contacted": "orange",
  "waiting reply": "orange",
  "follow-up needed": "orange",
  "positive professor reply": "green",
  "positive reply": "green",
  "negative professor reply": "red",
  "no response": "gray",
  "preparing official application": "purple",
  "application submitted": "blue",
  "under review": "blue",
  "interview invited": "green",
  rejected: "red",
  "offer received": "green",
  accepted: "green",
  closed: "gray",
  archived: "gray",
  high: "pink",
  medium: "orange",
  low: "gray",
};

export function StatusBadge({ value }: { value?: string }) {
  const label = value || "Unknown";
  const tone = toneMap[label.toLowerCase()] ?? "gray";
  return <Badge tone={tone}>{label}</Badge>;
}

export function PriorityBadge({ value }: { value?: string }) {
  const label = value || "Medium";
  const tone = toneMap[label.toLowerCase()] ?? "gray";
  return <Badge tone={tone}>{label}</Badge>;
}

export function FitScoreBadge({ value }: { value?: number }) {
  const score = value ?? 0;
  const tone: BadgeProps["tone"] = score >= 80 ? "green" : score >= 60 ? "orange" : "gray";
  return <Badge tone={tone}>{score}% fit</Badge>;
}
