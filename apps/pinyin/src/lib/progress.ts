import { useCallback, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'pinyin.progress.v1';

interface ProgressState {
  learned: string[];
  quizBest: number;
}

function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { learned: [], quizBest: 0 };
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return { learned: [], quizBest: 0 };
    const record = parsed as { learned?: unknown; quizBest?: unknown };
    const learned = Array.isArray(record.learned)
      ? record.learned.filter((value): value is string => typeof value === 'string')
      : [];
    const quizBest =
      typeof record.quizBest === 'number' && Number.isFinite(record.quizBest)
        ? Math.max(0, Math.floor(record.quizBest))
        : 0;
    return { learned, quizBest };
  } catch {
    return { learned: [], quizBest: 0 };
  }
}

function saveProgress(state: ProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be unavailable (private mode, quota); progress stays in memory.
  }
}

export interface ProgressApi {
  learned: Set<string>;
  quizBest: number;
  toggleLearned: (id: string) => void;
  recordQuiz: (score: number) => void;
}

export function useProgress(): ProgressApi {
  const [state, setState] = useState<ProgressState>(loadProgress);

  useEffect(() => {
    saveProgress(state);
  }, [state]);

  const toggleLearned = useCallback((id: string) => {
    setState((prev) => {
      const has = prev.learned.includes(id);
      return {
        ...prev,
        learned: has ? prev.learned.filter((value) => value !== id) : [...prev.learned, id],
      };
    });
  }, []);

  const recordQuiz = useCallback((score: number) => {
    setState((prev) => ({ ...prev, quizBest: Math.max(prev.quizBest, score) }));
  }, []);

  const learned = useMemo(() => new Set(state.learned), [state.learned]);

  return { learned, quizBest: state.quizBest, toggleLearned, recordQuiz };
}
