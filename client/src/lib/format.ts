export const goalLabel: Record<string, string> = {
  MUSCLE_GAIN: 'Muscle Gain',
  FAT_LOSS: 'Fat Loss',
  STRENGTH: 'Strength',
  GENERAL_FITNESS: 'General Fitness',
  MAINTENANCE: 'Maintenance'
};

export const difficultyLabel: Record<string, string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced'
};

export function dateShort(value?: string) {
  if (!value) return '-';
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(value));
}

export function formatKg(value?: number | null) {
  if (value === undefined || value === null) return '-';
  return `${value.toFixed(value % 1 ? 1 : 0)} kg`;
}
