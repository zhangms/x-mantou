const METRICS_KEY = 'pinyin.metrics.v1';
const MAX_EVENTS = 200;
const MAX_QUIZ_ROUNDS = 50;

export interface DayMetrics {
  activeSeconds: number;
  sessions: number;
  learned: number;
  blends: number;
  quizRounds: number;
  quizCorrect: number;
  quizTotal: number;
}

export interface QuizRoundRecord {
  date: string;
  correct: number;
  total: number;
}

export interface MetricsState {
  firstSeen: string;
  days: Record<string, DayMetrics>;
  quizRounds: QuizRoundRecord[];
  events: { t: number; name: string; detail?: string }[];
}

function todayKey(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function emptyDay(): DayMetrics {
  return {
    activeSeconds: 0,
    sessions: 0,
    learned: 0,
    blends: 0,
    quizRounds: 0,
    quizCorrect: 0,
    quizTotal: 0,
  };
}

function emptyMetrics(): MetricsState {
  return { firstSeen: todayKey(), days: {}, quizRounds: [], events: [] };
}

function loadMetrics(): MetricsState {
  try {
    const raw = localStorage.getItem(METRICS_KEY);
    if (!raw) return emptyMetrics();
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return emptyMetrics();
    const record = parsed as Partial<MetricsState>;
    const days: Record<string, DayMetrics> = {};
    if (typeof record.days === 'object' && record.days !== null) {
      for (const [key, value] of Object.entries(record.days)) {
        if (typeof value !== 'object' || value === null) continue;
        const day = value as Partial<DayMetrics>;
        days[key] = {
          activeSeconds: numberOr(day.activeSeconds, 0),
          sessions: numberOr(day.sessions, 0),
          learned: numberOr(day.learned, 0),
          blends: numberOr(day.blends, 0),
          quizRounds: numberOr(day.quizRounds, 0),
          quizCorrect: numberOr(day.quizCorrect, 0),
          quizTotal: numberOr(day.quizTotal, 0),
        };
      }
    }
    const quizRounds = Array.isArray(record.quizRounds)
      ? record.quizRounds.filter(
          (item): item is QuizRoundRecord =>
            typeof item === 'object' &&
            item !== null &&
            typeof (item as QuizRoundRecord).date === 'string' &&
            typeof (item as QuizRoundRecord).correct === 'number' &&
            typeof (item as QuizRoundRecord).total === 'number',
        )
      : [];
    const events = Array.isArray(record.events)
      ? record.events.filter(
          (item): item is { t: number; name: string; detail?: string } =>
            typeof item === 'object' &&
            item !== null &&
            typeof (item as { t?: unknown }).t === 'number' &&
            typeof (item as { name?: unknown }).name === 'string',
        )
      : [];
    return {
      firstSeen: typeof record.firstSeen === 'string' ? record.firstSeen : todayKey(),
      days,
      quizRounds: quizRounds.slice(-MAX_QUIZ_ROUNDS),
      events: events.slice(-MAX_EVENTS),
    };
  } catch {
    return emptyMetrics();
  }
}

function numberOr(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback;
}

let state: MetricsState = loadMetrics();

function persist(): void {
  try {
    localStorage.setItem(METRICS_KEY, JSON.stringify(state));
  } catch {
    // Storage may be unavailable; metrics stay in memory.
  }
}

function day(): DayMetrics {
  const key = todayKey();
  if (!state.days[key]) state.days[key] = emptyDay();
  return state.days[key];
}

function recordEvent(name: string, detail?: string): void {
  state.events.push({ t: Date.now(), name, detail });
  if (state.events.length > MAX_EVENTS) {
    state.events = state.events.slice(-MAX_EVENTS);
  }
}

export function recordSession(): void {
  state = loadMetrics();
  state.days[todayKey()] = day();
  day().sessions += 1;
  recordEvent('session_start');
  persist();
}

export function recordActiveSeconds(seconds: number): void {
  if (seconds <= 0) return;
  state = loadMetrics();
  day().activeSeconds += seconds;
  persist();
}

export function recordLearned(count: number): void {
  if (count <= 0) return;
  state = loadMetrics();
  day().learned += count;
  recordEvent('learned', String(count));
  persist();
}

export function recordBlend(): void {
  state = loadMetrics();
  day().blends += 1;
  persist();
}

export function recordQuiz(correct: number, total: number): void {
  state = loadMetrics();
  const today = day();
  today.quizRounds += 1;
  today.quizCorrect += correct;
  today.quizTotal += total;
  state.quizRounds.push({ date: todayKey(), correct, total });
  if (state.quizRounds.length > MAX_QUIZ_ROUNDS) {
    state.quizRounds = state.quizRounds.slice(-MAX_QUIZ_ROUNDS);
  }
  recordEvent('quiz_complete', `${correct}/${total}`);
  persist();
}


