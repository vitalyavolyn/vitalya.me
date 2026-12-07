export function formatRelativeTime(time: string): string {
  const now = new Date();
  const timestamp = new Date(time);
  const diff = Math.max(
    0,
    Math.floor((now.getTime() - timestamp.getTime()) / 1000),
  );
  const minutes = Math.floor(diff / 60);
  const hours = Math.floor(minutes / 60);
  const utcDay = (date: Date) =>
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const days = Math.floor((utcDay(now) - utcDay(timestamp)) / 86_400_000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (days > 0) {
    return rtf.format(0 - days, "day");
  }
  if (hours > 0) {
    return rtf.format(0 - hours, "hour");
  }
  if (minutes > 0) {
    return rtf.format(0 - minutes, "minute");
  }
  return rtf.format(0 - diff, "second");
}
