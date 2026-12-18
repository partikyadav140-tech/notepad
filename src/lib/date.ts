import { format, isToday, isYesterday, isThisWeek, parseISO, formatDistanceToNow } from "date-fns";

export function formatRelativeTime(iso: string): string {
  try {
    const date = parseISO(iso);
    const diffMs = Date.now() - date.getTime();
    if (diffMs < 45_000) return "Just now";
    if (diffMs < 24 * 60 * 60 * 1000) {
      return formatDistanceToNow(date, { addSuffix: true }).replace("about ", "");
    }
    if (isYesterday(date)) return `Yesterday, ${format(date, "HH:mm")}`;
    return format(date, "MMM d, yyyy");
  } catch {
    return "";
  }
}

export function formatFullTimestamp(iso: string): string {
  try {
    return format(parseISO(iso), "MMM d, yyyy 'at' h:mm a");
  } catch {
    return iso;
  }
}

export function formatEntryDate(dateOnly: string): string {
  try {
    const d = parseISO(dateOnly.slice(0, 10));
    if (isToday(d)) return "Today";
    if (isYesterday(d)) return "Yesterday";
    return format(d, "EEE, MMM d, yyyy");
  } catch {
    return dateOnly;
  }
}

export function getDateGroupLabel(isoOrDate: string): string {
  try {
    const d = parseISO(isoOrDate);
    if (isToday(d)) return "Today";
    if (isYesterday(d)) return "Yesterday";
    if (isThisWeek(d, { weekStartsOn: 1 })) return "Earlier this week";
    return format(d, "MMMM yyyy");
  } catch {
    return "Earlier";
  }
}

export function getGreeting(username: string): string {
  const hour = new Date().getHours();
  if (hour < 5) return `Quiet hours, ${username}`;
  if (hour < 12) return `Good morning, ${username}`;
  if (hour < 18) return `Good afternoon, ${username}`;
  return `Good evening, ${username}`;
}

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
