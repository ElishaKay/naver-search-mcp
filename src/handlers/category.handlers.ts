// Smithery/Cloudflare Workers 번들 환경에서는 JSON module import가 Node 폴리필(util 등)로
// 이어질 수 있어, 카테고리 데이터는 원격(JSON)에서 fetch로 가져옵니다.
// 기본 URL은 공개 Supabase Storage이며, 필요하면 ENV로 오버라이드할 수 있습니다.

const DEFAULT_CATEGORIES_URL =
  "https://zinaxvohukeylegzjayh.supabase.co/storage/v1/object/public/naver-search-mcp/categories.json";

function getCategoriesUrl(): string {
  // Smithery/Node/Workers 모두에서 접근 가능한 env 형태로 최대한 커버
  const envUrl =
    // Node
    (typeof process !== "undefined" && process?.env?.CATEGORIES_URL) ||
    // Workers-style
    (globalThis as any)?.CATEGORIES_URL;

  return typeof envUrl === "string" && envUrl.trim().length > 0
    ? envUrl.trim()
    : DEFAULT_CATEGORIES_URL;
}

// 메모리 누수 방지를 위한 지연 로딩 캐시
let categoriesCache: any[] | null = null;
let categoriesCachePromise: Promise<any[]> | null = null;

/**
 * 카테고리 데이터를 반환 (캐시된 데이터 사용)
 */
async function getCategoriesData(): Promise<any[]> {
  if (categoriesCache !== null) return categoriesCache;
  if (categoriesCachePromise) return categoriesCachePromise;

  const url = getCategoriesUrl();

  categoriesCachePromise = (async () => {
    // fetch timeout (Workers/Node 공통)
    const controller = new AbortController();
    const timeoutMs = 10_000;
    const t = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          accept: "application/json",
          // 일부 CDN에서 캐시를 활용하되, 너무 오래된 값이 필요하면 이 헤더 조정 가능
          "cache-control": "max-age=3600",
        },
      });

      if (!res.ok) {
        throw new Error(
          `Failed to fetch categories.json: ${res.status} ${res.statusText}`
        );
      }

      const data = (await res.json()) as unknown;
      if (!Array.isArray(data)) {
        throw new Error(`Invalid categories.json format: expected array`);
      }

      categoriesCache = data;
      return categoriesCache;
    } catch (err: any) {
      // 다음 호출에서 재시도 가능하게 promise 캐시만 제거
      categoriesCachePromise = null;
      throw new Error(
        `카테고리 데이터 로딩 실패: ${err?.message ?? String(err)} (url=${url})`
      );
    } finally {
      clearTimeout(t);
    }
  })();

  return categoriesCachePromise;
}

/**
 * 캐시 정리 함수 (메모리 누수 방지)
 */
export function clearCategoriesCache(): void {
  categoriesCache = null;
  categoriesCachePromise = null;
}

// Category data structure
interface CategoryData {
  code: string;
  level1: string; // 대분류
  level2: string; // 중분류
  level3: string; // 소분류
  level4: string; // 세분류
}

/**
 * 번들된 JSON 데이터에서 카테고리 데이터 로드
 */
async function loadCategoryData(): Promise<CategoryData[]> {
  // 지연 로딩된 캐시 데이터 사용
  const data = await getCategoriesData();
  console.error(`Loaded ${data.length} categories from remote JSON data`);
  return data as CategoryData[];
}

/**
 * 퍼지 매칭과 랭킹을 포함한 스마트 카테고리 검색
 */
async function smartCategorySearch(
  query: string,
  maxResults: number = 10
): Promise<Array<CategoryData & { score: number; matchType: string }>> {
  const categories = await loadCategoryData();
  const searchQuery = query.toLowerCase().trim();
  const results: Array<CategoryData & { score: number; matchType: string }> =
    [];

  for (const category of categories) {
    let bestScore = 0;
    let bestMatchType = "";

    // Check all levels for matches
    const levels = [
      { value: category.level1, name: "대분류" },
      { value: category.level2, name: "중분류" },
      { value: category.level3, name: "소분류" },
      { value: category.level4, name: "세분류" },
    ];

    for (const level of levels) {
      if (!level.value) continue;

      const levelText = level.value.toLowerCase();
      let score = 0;
      let matchType = "";

      // Level-based bonus (대분류 우선)
      let levelBonus = 0;
      if (level.name === "대분류") levelBonus = 50;
      else if (level.name === "중분류") levelBonus = 30;
      else if (level.name === "소분류") levelBonus = 20;
      else if (level.name === "세분류") levelBonus = 10;

      // Exact match (highest priority)
      if (levelText === searchQuery) {
        score = 100 + levelBonus;
        matchType = `정확일치(${level.name})`;
      }
      // Starts with (high priority)
      else if (levelText.startsWith(searchQuery)) {
        score = 80 + levelBonus;
        matchType = `시작일치(${level.name})`;
      }
      // Contains (medium priority)
      else if (levelText.includes(searchQuery)) {
        score = 60 + levelBonus;
        matchType = `포함일치(${level.name})`;
      }
      // Fuzzy match for similar terms
      else {
        const similarity = calculateSimilarity(searchQuery, levelText);
        if (similarity > 0.6) {
          score = Math.floor(similarity * 40) + levelBonus; // 0.6-1.0 -> 24-40 points + level bonus
          matchType = `유사일치(${level.name})`;
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestMatchType = matchType;
      }
    }

    if (bestScore > 0) {
      results.push({
        ...category,
        score: bestScore,
        matchType: bestMatchType,
      });
    }
  }

  // Sort by score (descending), then by category code (ascending for 대분류 priority)
  return results
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score; // Higher score first
      }
      // If same score, prioritize by category code (대분류 codes are typically smaller)
      return a.code.localeCompare(b.code);
    })
    .slice(0, maxResults);
}

/**
 * 두 문자열 간의 유사도 계산 (간단한 구현)
 */
function calculateSimilarity(str1: string, str2: string): number {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;

  if (longer.length === 0) return 1.0;

  const editDistance = levenshteinDistance(longer, shorter);
  return (longer.length - editDistance) / longer.length;
}

/**
 * 두 문자열 간의 Levenshtein 거리 계산
 */
function levenshteinDistance(str1: string, str2: string): number {
  const matrix = Array(str2.length + 1)
    .fill(null)
    .map(() => Array(str1.length + 1).fill(null));

  for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;

  for (let j = 1; j <= str2.length; j++) {
    for (let i = 1; i <= str1.length; i++) {
      const substitutionCost = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,
        matrix[j - 1][i] + 1,
        matrix[j - 1][i - 1] + substitutionCost
      );
    }
  }

  return matrix[str2.length][str1.length];
}

/**
 * 카테고리 검색 핸들러
 */
export const findCategoryHandler = async ({ query, max_results = 10 }: any) => {
  try {
    const results = await smartCategorySearch(query, max_results);

    if (results.length === 0) {
      return {
        message: `"${query}"와 관련된 카테고리를 찾을 수 없습니다. 다른 검색어를 시도해보세요.`,
        suggestions: [
          "패션",
          "화장품",
          "가구",
          "스마트폰",
          "가전제품",
          "스포츠",
          "도서",
          "자동차",
          "식품",
          "뷰티",
        ],
      };
    }

    const responseData: any = {
      message: `"${query}" 검색 결과 (${results.length}개, 관련도순 정렬)`,
      total_found: results.length,
      categories: results.map((cat) => ({
        code: cat.code,
        category: [cat.level1, cat.level2, cat.level3, cat.level4]
          .filter(Boolean)
          .join(" > "),
        match_type: cat.matchType,
        score: cat.score,
        levels: {
          대분류: cat.level1 || "",
          중분류: cat.level2 || "",
          소분류: cat.level3 || "",
          세분류: cat.level4 || "",
        },
      })),
      next_steps: {
        trend_analysis: `이제 datalab_shopping_category 도구로 각 카테고리의 트렌드 분석이 가능합니다`,
        age_analysis: `datalab_shopping_age 도구로 연령별 쇼핑 패턴을 분석할 수 있습니다`,
        gender_analysis: `datalab_shopping_gender 도구로 성별 쇼핑 패턴을 분석할 수 있습니다`,
        device_analysis: `datalab_shopping_device 도구로 디바이스별 쇼핑 패턴을 분석할 수 있습니다`,
      },
    };

    return responseData;
  } catch (error: any) {
    throw new Error(`카테고리 검색 중 오류 발생: ${error.message}`);
  }
};

export const categoryToolHandlers: Record<string, (args: any) => Promise<any>> =
  {
    find_category: findCategoryHandler,
  };
