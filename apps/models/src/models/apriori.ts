export type TransactionRow = {
  id: number;
  items: string;
};

export type AprioriOptions = {
  minSupport?: number;
  minConfidence?: number;
  maxItemsetSize?: number;
};

export type FrequentItemset = {
  items: string[];
  support: number;
};

export type AssociationRule = {
  antecedent: string[];
  consequent: string[];
  support: number;
  confidence: number;
  lift: number;
};

export type AprioriModel = {
  transactions: string[][];
  frequentItemsets: FrequentItemset[];
  rules: AssociationRule[];
  transactionCount: number;
  minSupport: number;
  minConfidence: number;
};

export type AprioriRecommendation = {
  suggested: string[];
  rules: AssociationRule[];
};

export function parseTransactions(rows: TransactionRow[]): string[][] {
  return rows.map((row) =>
    row.items
      .split(/[,，;；、|]/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0),
  );
}

const keyOf = (items: string[]): string => [...items].sort().join('\u0001');

const countSupport = (transactions: string[][], items: string[]): number => {
  let count = 0;
  for (const transaction of transactions) {
    if (items.every((item) => transaction.includes(item))) {
      count += 1;
    }
  }
  return count / transactions.length;
};

export function trainApriori(
  rows: TransactionRow[],
  options: AprioriOptions = {},
): AprioriModel {
  const transactions = parseTransactions(rows);
  const minSupport = Math.max(0.01, options.minSupport ?? 0.3);
  const minConfidence = Math.max(0.01, Math.min(1, options.minConfidence ?? 0.6));
  const maxItemsetSize = Math.max(2, Math.round(options.maxItemsetSize ?? 3));
  const supportByKey = new Map<string, number>();
  const itemsetsBySize: FrequentItemset[][] = [];

  const universe = [...new Set(transactions.flat())].sort();
  const sizeOne: FrequentItemset[] = [];
  for (const item of universe) {
    const support = countSupport(transactions, [item]);
    if (support >= minSupport) {
      const itemset = { items: [item], support };
      sizeOne.push(itemset);
      supportByKey.set(keyOf(itemset.items), support);
    }
  }
  itemsetsBySize.push(sizeOne);

  for (let size = 2; size <= maxItemsetSize; size += 1) {
    const previous = itemsetsBySize[size - 2];
    const candidates = new Map<string, string[]>();
    for (let left = 0; left < previous.length; left += 1) {
      for (let right = left + 1; right < previous.length; right += 1) {
        const merged = [...new Set([...previous[left].items, ...previous[right].items])].sort();
        if (merged.length !== size) {
          continue;
        }
        const subsets = merged
          .filter((_, index) => index < merged.length)
          .map((_, skipIndex) => merged.filter((__, index) => index !== skipIndex));
        if (subsets.some((subset) => !supportByKey.has(keyOf(subset)))) {
          continue;
        }
        candidates.set(keyOf(merged), merged);
      }
    }
    const current: FrequentItemset[] = [];
    for (const items of candidates.values()) {
      const support = countSupport(transactions, items);
      if (support >= minSupport) {
        current.push({ items, support });
        supportByKey.set(keyOf(items), support);
      }
    }
    if (current.length === 0) {
      break;
    }
    itemsetsBySize.push(current);
  }

  const frequentItemsets = itemsetsBySize.flat();
  const rules: AssociationRule[] = [];
  for (const itemset of frequentItemsets) {
    if (itemset.items.length < 2) {
      continue;
    }
    const totalMasks = 1 << itemset.items.length;
    for (let mask = 1; mask < totalMasks - 1; mask += 1) {
      const antecedent: string[] = [];
      const consequent: string[] = [];
      for (let index = 0; index < itemset.items.length; index += 1) {
        if (mask & (1 << index)) {
          antecedent.push(itemset.items[index]);
        } else {
          consequent.push(itemset.items[index]);
        }
      }
      const antecedentSupport = supportByKey.get(keyOf(antecedent)) ?? countSupport(transactions, antecedent);
      const consequentSupport = supportByKey.get(keyOf(consequent)) ?? countSupport(transactions, consequent);
      if (antecedentSupport <= 0 || consequentSupport <= 0) {
        continue;
      }
      const confidence = itemset.support / antecedentSupport;
      if (confidence < minConfidence) {
        continue;
      }
      rules.push({
        antecedent: antecedent.sort(),
        consequent: consequent.sort(),
        support: itemset.support,
        confidence,
        lift: confidence / consequentSupport,
      });
    }
  }
  rules.sort(
    (left, right) =>
      right.confidence - left.confidence ||
      right.support - left.support ||
      right.lift - left.lift,
  );

  return {
    transactions,
    frequentItemsets,
    rules,
    transactionCount: transactions.length,
    minSupport,
    minConfidence,
  };
}

export function recommendApriori(
  model: AprioriModel,
  selectedItems: string[],
): AprioriRecommendation {
  const selected = new Set(selectedItems);
  if (selected.size === 0) {
    return { suggested: [], rules: [] };
  }
  const matching = model.rules.filter((rule) =>
    rule.antecedent.every((item) => selected.has(item)),
  );
  const suggestedScores = new Map<string, number>();
  for (const rule of matching) {
    for (const item of rule.consequent) {
      if (selected.has(item)) {
        continue;
      }
      suggestedScores.set(
        item,
        Math.max(suggestedScores.get(item) ?? 0, rule.confidence * rule.lift),
      );
    }
  }
  const suggested = [...suggestedScores.entries()]
    .sort((left, right) => right[1] - left[1])
    .map(([item]) => item);
  return { suggested, rules: matching.slice(0, 8) };
}
