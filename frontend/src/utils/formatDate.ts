import {
  differenceInDays,
  differenceInHours,
  differenceInMinutes,
  differenceInSeconds,
  differenceInWeeks,
  format,
  isValid,
  parseISO,
} from 'date-fns';

type DateInput = Date | string | number | null | undefined;

function toValidDate(input: DateInput): Date | null {
  if (!input) return null;
  const date = typeof input === 'string' ? parseISO(input) : new Date(input);
  return isValid(date) ? date : null;
}

export function formatCompactDate(input: DateInput): string {
  const date = toValidDate(input);
  if (!date) return '';

  const now = new Date();
  if (differenceInSeconds(now, date) < 60) return 'now';

  const weeks = differenceInWeeks(now, date);
  if (weeks >= 1) return `${weeks}w`;

  const days = differenceInDays(now, date);
  if (days >= 1) return `${days}d`;

  const hours = differenceInHours(now, date);
  if (hours >= 1) return `${hours}h`;

  const minutes = differenceInMinutes(now, date);
  return `${Math.max(1, minutes)}m`;
}

export function formatFullDate(input: DateInput): string {
  const date = toValidDate(input);
  if (!date) return '';

  return format(date, "MMMM d, yyyy 'at' h:mm a");
}
