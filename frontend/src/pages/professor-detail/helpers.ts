export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function imageSrc(path?: string) {
  const value = (path ?? "").trim();
  if (!value) {
    return "";
  }
  if (/^(https?:|data:|file:)/i.test(value)) {
    return value;
  }
  return `file://${value.replace(/\\/g, "/")}`;
}

export type BadgeTone = "blue" | "green" | "orange" | "cyan" | "purple" | "red" | "gray" | "pink";

export function outreachColor(status: string): BadgeTone {
  const map: Record<string, BadgeTone> = {
    "Positive reply": "green",
    "Asked for CV": "green",
    "Asked for proposal": "green",
    "Meeting suggested": "green",
    "Waiting reply": "orange",
    "Follow-up needed": "orange",
    "Professor contacted": "blue",
    "Not contacted": "purple",
    "Negative reply": "red",
    "No response": "red",
  };
  return map[status] ?? "purple";
}
