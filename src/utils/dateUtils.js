export const FOLLOW_UP_DELAY_DAYS = 12;

function parseDateString(value) {
  if (!value) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) {
    return null;
  }

  return new Date(year, month - 1, day, 12, 0, 0);
}

export function formatDate(value) {
  const date = parseDateString(value);

  if (!date) {
    return "";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function getDaysSince(value) {
  const date = parseDateString(value);

  if (!date) {
    return 0;
  }

  const difference = Date.now() - date.getTime();
  return Math.max(0, Math.floor(difference / (1000 * 60 * 60 * 24)));
}

export function isFollowUpNeeded(candidate) {
  if (!candidate) {
    return false;
  }

  if (candidate.status === "Relance à faire") {
    return true;
  }

  if (candidate.status !== "En attente") {
    return false;
  }

  if (candidate.response?.trim()) {
    return false;
  }

  return getDaysSince(candidate.appliedDate) >= FOLLOW_UP_DELAY_DAYS;
}
