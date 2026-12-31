const REVIEW_KEY = 'pinyin.review.v1';
const MAX_REVIEW = 24;

export function loadReview(): string[] {
  try {
    const raw = localStorage.getItem(REVIEW_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is string => typeof value === 'string').slice(0, MAX_REVIEW);
  } catch {
    return [];
  }
}

function saveReview(ids: string[]): void {
  try {
    localStorage.setItem(REVIEW_KEY, JSON.stringify(ids));
  } catch {
    // Storage may be unavailable; review still works within the current round.
  }
}

export function addReview(id: string): void {
  const next = [id, ...loadReview().filter((value) => value !== id)].slice(0, MAX_REVIEW);
  saveReview(next);
}

export function removeReview(id: string): void {
  saveReview(loadReview().filter((value) => value !== id));
}
