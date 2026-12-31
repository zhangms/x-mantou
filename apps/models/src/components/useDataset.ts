import { useEffect, useState } from 'react';
import type { DatasetFile } from '../modelCatalog';

declare global {
  var __MODELS_DATASETS__: Record<string, DatasetFile<unknown>> | undefined;
}

type DatasetState<Row> = {
  status: 'loading' | 'ready' | 'error';
  data: DatasetFile<Row> | null;
  error: string | null;
};

const datasetCache = new Map<string, Promise<DatasetFile<unknown>>>();

const loadDataset = <Row,>(fileName: string): Promise<DatasetFile<Row>> => {
  const existing = datasetCache.get(fileName);
  if (existing) {
    return existing as Promise<DatasetFile<Row>>;
  }
  const inline = globalThis.__MODELS_DATASETS__?.[fileName];
  const request = (
    inline
      ? Promise.resolve(inline as DatasetFile<Row>)
      : fetch(`${import.meta.env.BASE_URL}datasets/${fileName}`).then((response) => {
          if (!response.ok) {
            throw new Error(`数据集加载失败：${response.status}`);
          }
          return response.json() as Promise<DatasetFile<Row>>;
        })
  ).catch((error: unknown) => {
    datasetCache.delete(fileName);
    throw error;
  });
  datasetCache.set(fileName, request as Promise<DatasetFile<unknown>>);
  return request;
};

export function useDataset<Row>(fileName: string): DatasetState<Row> {
  const [state, setState] = useState<DatasetState<Row>>({
    status: 'loading',
    data: null,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading', data: null, error: null });
    loadDataset<Row>(fileName)
      .then((data) => {
        if (!cancelled) {
          setState({ status: 'ready', data, error: null });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: 'error',
            data: null,
            error: error instanceof Error ? error.message : '数据集加载失败',
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [fileName]);

  return state;
}
