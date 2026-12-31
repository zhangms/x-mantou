import { MODEL_CATALOG, type ModelMeta } from './modelCatalog';

export function getModelMeta(slug: string): ModelMeta {
  const meta = MODEL_CATALOG.find((item) => item.slug === slug);
  if (!meta) {
    throw new Error(`Unknown model: ${slug}`);
  }
  return meta;
}
