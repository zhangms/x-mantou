import { useCallback, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'pinyin.progress.v1';

interface ProgressState {
  learned: string[];
  quizBest: number;
  recentScores: number[];
}

const EMPTY_PROGRESS: ProgressState = { learned: [], quizBest: 0, recentScores: [] };

function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return EMPTY_PROGRESS;
    const record = parsed as { learned?: unknown; quizBest?: unknown; recentScores?: unknown };
    const learned = Array.isArray(record.learned)
      ? record.learned.filter((value): value is string => typeof value === 'string')
      : [];
    const quizBest =
      typeof record.quizBest === 'number' && Number.isFinite(record.quizBest)
        ? Math.max(0, Math.floor(record.quizBest))
        : 0;
    const recentScores = Array.isArray(record.recentScores)
      ? record.recentScores
          .filter((value): value is number => typeof value === 'number' && Number.isFinite(value))
          .map((value) => Math.max(0, Math.floor(value)))
          .slice(-3)
      : [];
    return { learned, quizBest, recentScores };
  } catch {
    return EMPTY_PROGRESS;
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
  quizRecent: number[];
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
    setState((prev) => ({
      ...prev,
      quizBest: Math.max(prev.quizBest, score),
      recentScores: [...prev.recentScores, score].slice(-3),
    }));
  }, []);

  const learned = useMemo(() => new Set(state.learned), [state.learned]);

  return {
    learned,
    quizBest: state.quizBest,
    quizRecent: state.recentScores,
    toggleLearned,
    recordQuiz,
  };
}
