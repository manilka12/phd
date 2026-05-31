type EmailStatusLike = {
  direction?: string;
  status?: string;
};

const unreadStatuses = new Set(["received", "unread"]);

export function isUnreadInboundEmail(email: EmailStatusLike) {
  return email.direction?.toLowerCase() === "inbound" && unreadStatuses.has((email.status || "").toLowerCase());
}
