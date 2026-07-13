import type{posts, articles} from "../types"

export interface RankedResult<T> {
  item: T;
  score: number;
  breakdown: {
    lexical: number;
    recency: number;
    popularity: number;
    semantic: number;
  };
}

type SearchItem = {
    title: string
    body: string
    created_time: string
    num_of_likes: number
    num_of_comments: number
    topics: string[] | null
    team_tags: string[] | null
    tags: string[] | null
}

type FieldName= "title" | "body" |  "topics" | "team_tags" | "tags"

type SearchOptions<T extends SearchItem> = {
  semanticScore?: (item: T, query: string) => number;
  semanticWeight?: number;
  lexicalWeight?: number;
  recencyWeight?: number;
  popularityWeight?: number;
  recencyHalfLifeHours?: number;
  bm25K1?: number;
  bm25B?: number;
  fieldWeights?: Partial<Record<FieldName, number>>;
};

const DEFAULTS = {
  semanticWeight: 0.35,
  lexicalWeight: 0.45,
  recencyWeight: 0.15,
  popularityWeight: 0.05,
  recencyHalfLifeHours: 72,
  bm25K1: 1.2,
  bm25B: 0.75,
  fieldWeights: { title: 5, body: 3, topics: 2, team_tags: 2, tags: 1 } as Partial<Record<FieldName, number>>,
};

function normalize(text: string): string {
  return text.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
}

function tokenize(text: string): string[] {
  const s = normalize(text);
  return s ? s.split(/[^\p{L}\p{N}]+/u).filter(Boolean) : []; 
}

function unique(tokens: string[]): string[] {
  return [...new Set(tokens)];
}

function safeDate(value: string): number {
  const t = new Date(value).getTime();
  return Number.isFinite(t) ? t : 0;
}

function getFieldText(item: SearchItem, field: FieldName): string {
  const v = item[field];
  return Array.isArray(v) ? v.join(" ") : (v ?? "");
}

type CorpusStats = {
  
  totalDocs: number;
  avgDocLenByField: Record<FieldName, number>;
  docFreqByField: Record<FieldName, Map<string, number>>;
};

function buildCorpusStats<T extends SearchItem>(items: T[]): CorpusStats {
    const fields: FieldName[] = ["title", "body", "topics", "team_tags", "tags"];
    const docFreqByField: Record<FieldName, Map<string, number>> = {
        title: new Map(),
        body: new Map(),
        topics: new Map(),
        team_tags: new Map(),
        tags: new Map()
    };
    
    const totalFieldLengths: Record<FieldName, number> = {
        title: 0,
        body: 0,
        topics: 0,
        team_tags: 0,
        tags: 0
    };

    for (const item of items) {
        for (const field of fields) {
            const token=tokenize(getFieldText(item, field));
            totalFieldLengths[field] += token.length;
            const uniqueTokens = unique(token);
            for (const t of uniqueTokens) {
                docFreqByField[field].set(t, (docFreqByField[field].get(t) ?? 0) + 1);
            }
        }
    }
    const avgFieldLengths={} as Record<FieldName, number>;
    for (const field of fields) {
        avgFieldLengths[field] = items.length ? totalFieldLengths[field] / items.length : 0;

    }
    return {totalDocs: items.length, avgDocLenByField: avgFieldLengths, docFreqByField};
  
}

function bm25FieldScore(
    fieldText: string,
    queryTokens: string[],
    stats: CorpusStats,
    field: FieldName,
    k1: number,
    b: number
): number {
  const docTokens = tokenize(fieldText);
  if (docTokens.length === 0 || queryTokens.length === 0 || stats.totalDocs === 0) return 0;
  const tf = new Map<string, number>();
  for (const token of docTokens) tf.set(token, (tf.get(token) ?? 0) + 1);
  const avgdl = Math.max(1, stats.avgDocLenByField[field] || 1);
  const dl = docTokens.length;
  const denomBase = k1 * (1 - b + b * (dl / avgdl));
  let score = 0;
  for (const token of unique(queryTokens)) {
    const termFreq = tf.get(token) ?? 0;
    if (termFreq === 0) continue;
    const df = stats.docFreqByField[field].get(token) ?? 0;
    const idf = Math.log(1 + (stats.totalDocs - df + 0.5) / (df + 0.5));
    score += idf * ((termFreq * (k1 + 1)) / (termFreq + denomBase));
  }
  return score;
}

function lexicalScore(
  item: SearchItem,
  qNorm: string,
  qTokens: string[],
  fieldWeights: Partial<Record<FieldName, number>>,
  stats: CorpusStats,
  k1: number,
  b: number
): number {
  const fields: FieldName[] = ["title", "body", "topics", "team_tags", "tags"];
  let score = 0;
  for (const field of fields) {
    const w = fieldWeights[field] ?? 1;
    const fieldText = getFieldText(item, field);
    const text = normalize(fieldText);
    if (!text) continue;
    score += bm25FieldScore(fieldText, qTokens, stats, field, k1, b) * w;
    if (text === qNorm) score += 10 * w;
    else if (text.startsWith(qNorm)) score += 5 * w;
    if (qNorm.includes(" ") && text.includes(qNorm)) score += 3 * w;
    for (const token of qTokens) {
      if (text.includes(token)) score += w;
    }
  }
  return score;
}

function recencyScore(createdTime: string, halfLifeHours: number): number {
  const ageHours = Math.max(0, Date.now() - new Date(createdTime).getTime()) / 3.6e6;
  return Number.isFinite(ageHours) ? Math.exp(-ageHours / Math.max(1, halfLifeHours)) : 0;
}

function popularityScore(likes: number, comments: number): number {
  return Math.log(1 + Math.max(0, likes)) * 0.7 + Math.log(1 + Math.max(0, comments)) * 0.3;
}

export function rankItems<T extends SearchItem>(
  items: T[],
  keyword: string,
  options: SearchOptions<T> = {}
): RankedResult<T>[] {
  const opts = {
    ...DEFAULTS,
    ...options,
    fieldWeights: { ...DEFAULTS.fieldWeights, ...(options.fieldWeights ?? {}) },
  };
  const qNorm = normalize(keyword);
  if (!qNorm) return [];
  const qTokens = tokenize(keyword);
  const stats = buildCorpusStats(items);

  return items
    .map((item): RankedResult<T> => {
      const lexical = lexicalScore(item, qNorm, qTokens, opts.fieldWeights, stats, opts.bm25K1, opts.bm25B);
      const recency = recencyScore(item.created_time, opts.recencyHalfLifeHours);
      const popularity = popularityScore(item.num_of_likes, item.num_of_comments);
      const semantic = options.semanticScore
        ? Math.max(0, Math.min(1, options.semanticScore(item, qNorm)))
        : 0;
      return {
        item,
        score:
          opts.lexicalWeight * lexical +
          opts.recencyWeight * recency +
          opts.popularityWeight * popularity +
          opts.semanticWeight * semantic,
        breakdown: { lexical, recency, popularity, semantic },
      };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.breakdown.lexical !== a.breakdown.lexical) return b.breakdown.lexical - a.breakdown.lexical;
      if (b.breakdown.recency !== a.breakdown.recency) return b.breakdown.recency - a.breakdown.recency;
      if (b.breakdown.popularity !== a.breakdown.popularity) return b.breakdown.popularity - a.breakdown.popularity;
      return safeDate(b.item.created_time) - safeDate(a.item.created_time);
    });
}

export function rankPosts(
  posts: posts[],
  keyword: string,
  options: SearchOptions<posts> = {}
): RankedResult<posts>[] {
  return rankItems(posts, keyword, options);
}

export function rankArticles(
  articles: articles[],
  keyword: string,
  options: SearchOptions<articles> = {}
): RankedResult<articles>[] {
  return rankItems(articles, keyword, options);
}