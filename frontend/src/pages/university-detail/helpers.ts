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

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";
}
