export function formatDate(date: string) {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return null;

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(value);
}
