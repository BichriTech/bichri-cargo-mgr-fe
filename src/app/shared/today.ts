// Today as YYYY-MM-DD, in the user's own time zone
export function today(): string {
  const now = new Date();
  const twoDigits = (value: number) => `${value}`.padStart(2, '0');
  return `${now.getFullYear()}-${twoDigits(now.getMonth() + 1)}-${twoDigits(now.getDate())}`;
}
