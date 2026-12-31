export type CodeTokenKind =
  | 'plain'
  | 'keyword'
  | 'type'
  | 'string'
  | 'number'
  | 'comment'
  | 'function';

export type CodeToken = {
  kind: CodeTokenKind;
  text: string;
};

const KEYWORDS: Record<string, true> = {
  import: true,
  export: true,
  from: true,
  type: true,
  interface: true,
  const: true,
  let: true,
  var: true,
  function: true,
  return: true,
  if: true,
  else: true,
  for: true,
  while: true,
  do: true,
  of: true,
  in: true,
  break: true,
  continue: true,
  switch: true,
  case: true,
  default: true,
  new: true,
  class: true,
  extends: true,
  implements: true,
  as: true,
  typeof: true,
  instanceof: true,
  throw: true,
  try: true,
  catch: true,
  finally: true,
  delete: true,
  await: true,
  async: true,
  readonly: true,
  public: true,
  private: true,
  protected: true,
  static: true,
  enum: true,
  keyof: true,
  infer: true,
  satisfies: true,
  declare: true,
  namespace: true,
};

const TYPE_WORDS: Record<string, true> = {
  number: true,
  string: true,
  boolean: true,
  void: true,
  unknown: true,
  never: true,
  any: true,
  object: true,
  symbol: true,
  bigint: true,
  true: true,
  false: true,
  null: true,
  undefined: true,
  Math: true,
  Array: true,
  Map: true,
  Set: true,
  Record: true,
  Partial: true,
  Pick: true,
  Omit: true,
  Readonly: true,
  Error: true,
  Number: true,
  String: true,
  Boolean: true,
  JSON: true,
  Date: true,
  Promise: true,
};

const isIdentifierStart = (char: string): boolean =>
  (char >= 'a' && char <= 'z') ||
  (char >= 'A' && char <= 'Z') ||
  char === '_' ||
  char === '$';

const isIdentifierPart = (char: string): boolean =>
  isIdentifierStart(char) || (char >= '0' && char <= '9');

export function tokenizeCode(source: string): CodeToken[][] {
  const lines: CodeToken[][] = [[]];
  const push = (kind: CodeTokenKind, text: string) => {
    const parts = text.split('\n');
    for (let index = 0; index < parts.length; index += 1) {
      if (index > 0) {
        lines.push([]);
      }
      if (parts[index].length > 0) {
        lines[lines.length - 1].push({ kind, text: parts[index] });
      }
    }
  };
  let cursor = 0;
  let pending = '';
  const flushPlain = () => {
    if (pending.length > 0) {
      push('plain', pending);
      pending = '';
    }
  };
  while (cursor < source.length) {
    const char = source[cursor];
    const next = source[cursor + 1];
    if (char === '/' && next === '/') {
      flushPlain();
      const end = source.indexOf('\n', cursor);
      const stop = end === -1 ? source.length : end;
      push('comment', source.slice(cursor, stop));
      cursor = stop;
      continue;
    }
    if (char === '/' && next === '*') {
      flushPlain();
      const end = source.indexOf('*/', cursor + 2);
      const stop = end === -1 ? source.length : end + 2;
      push('comment', source.slice(cursor, stop));
      cursor = stop;
      continue;
    }
    if (char === "'" || char === '"' || char === '`') {
      flushPlain();
      let end = cursor + 1;
      while (end < source.length) {
        if (source[end] === '\\') {
          end += 2;
          continue;
        }
        if (source[end] === char) {
          end += 1;
          break;
        }
        end += 1;
      }
      const stop = Math.min(end, source.length);
      push('string', source.slice(cursor, stop));
      cursor = stop;
      continue;
    }
    if (char >= '0' && char <= '9') {
      flushPlain();
      const match = /^(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(
        source.slice(cursor),
      );
      const text = match ? match[0] : char;
      push('number', text);
      cursor += text.length;
      continue;
    }
    if (isIdentifierStart(char)) {
      flushPlain();
      let end = cursor + 1;
      while (end < source.length && isIdentifierPart(source[end])) {
        end += 1;
      }
      const word = source.slice(cursor, end);
      let lookahead = end;
      while (lookahead < source.length && (source[lookahead] === ' ' || source[lookahead] === '\t')) {
        lookahead += 1;
      }
      const kind: CodeTokenKind = Object.hasOwn(KEYWORDS, word)
        ? 'keyword'
        : Object.hasOwn(TYPE_WORDS, word) || (word[0] >= 'A' && word[0] <= 'Z')
          ? 'type'
          : source[lookahead] === '('
            ? 'function'
            : 'plain';
      push(kind, word);
      cursor = end;
      continue;
    }
    pending += char;
    cursor += 1;
  }
  flushPlain();
  return lines;
}
