export type ReadinessCategory = {
  key: string;
  label: string;
  weight: number;
  progress: number;
  note: string;
};

export function clampPercent(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function sumWeightedProgress(categories: ReadinessCategory[]) {
  const totalWeight = categories.reduce((sum, category) => sum + category.weight, 0);

  if (totalWeight === 0) {
    return 0;
  }

  const weightedScore = categories.reduce(
    (sum, category) => sum + category.progress * category.weight,
    0,
  );

  return clampPercent(weightedScore / totalWeight);
}

export function formatDate(value: string) {
  const date = value.length === 10 ? new Date(`${value}T12:00:00`) : new Date(value);

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function parseDate(value: string) {
  return value.length === 10 ? new Date(`${value}T12:00:00`) : new Date(value);
}

export function formatCountdown(value: string, current = new Date()) {
  const target = parseDate(value);
  const diff = target.getTime() - current.getTime();

  if (diff <= 0) {
    return "Live";
  }

  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

  if (days === 1) {
    return "1 day";
  }

  return `${days} days`;
}

export function progressToWidth(progress: number) {
  return `${clampPercent(progress)}%`;
}