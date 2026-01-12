import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  DatalabSearchSchema,
  DatalabShoppingSchema,
  DatalabShoppingDeviceSchema,
  DatalabShoppingGenderSchema,
  DatalabShoppingAgeSchema,
  DatalabShoppingKeywordsSchema,
  DatalabShoppingKeywordDeviceSchema,
  DatalabShoppingKeywordGenderSchema,
  DatalabShoppingKeywordAgeSchema,
} from "../../schemas/datalab.schemas.js";
import { datalabToolHandlers } from "../../handlers/datalab.handlers.js";

/**
 * 데이터랩 도구를 위한 메타데이터 인터페이스
 *
 * MCP 서버에 데이터랩 도구를 등록하기 위해 필요한 구조를 정의합니다.
 *
 * @property name - 고유 도구 식별자 (예: "datalab_search")
 * @property title - 사용자에게 표시할 이름
 * @property description - 도구 사용법을 포함한 상세 설명
 * @property schema - 입력 유효성 검사를 위한 Zod 스키마
 * @property annotations - MCP 프로토콜 힌트 (readOnlyHint, openWorldHint)
 */
interface DatalabToolMetadata {
  name: string;
  title: string;
  description: string;
  schema: any;
  annotations?: {
    readOnlyHint?: boolean;
    openWorldHint?: boolean;
  };
}

/**
 * MCP 서버에 모든 네이버 데이터랩 트렌드 분석 도구를 등록합니다.
 *
 * 이 함수는 다양한 트렌드 분석 기능을 위한 9개 데이터랩 도구를 등록합니다:
 * - 검색어 트렌드 분석
 * - 쇼핑 카테고리 트렌드
 * - 기기별/성별/연령별 트렌드 분석
 * - 키워드 비교 및 분석
 *
 * 각 도구는 다음과 함께 등록됩니다:
 * - 고유 이름과 표시 제목
 * - 상세 설명 (한국/영어 이중 언어)
 * - 입력 유효성 검사 스키마
 * - MCP 프로토콜 어노테이션
 *
 * 도구는 자동으로 datalabToolHandlers의 해당 핸들러에게 위임합니다.
 *
 * @param server - 도구를 등록할 McpServer 인스턴스
 *
 * @example
 * ```ts
 * import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
 * import { registerDatalabTools } from "./registrars/tools/datalab-tools.js";
 *
 * const server = new McpServer({ name: "test", version: "1.0.0" });
 * registerDatalabTools(server);
 * // 9개 데이터랩 도구가 서버에 등록됩니다
 * ```
 */
export function registerDatalabTools(server: McpServer): void {
  const datalabTools: DatalabToolMetadata[] = [
    {
      name: "datalab_search",
      title: "Naver DataLab Search Trends",
      description:
        "📊 Analyze search keyword trends over time using Naver DataLab. Track popularity changes, seasonal patterns, and compare multiple keywords. Perfect for market research and trend analysis. For current trend analysis or 'recent trends', use get_current_korean_time to determine proper date ranges. (네이버 데이터랩 검색어 트렌드 분석, 현재 트렌드나 최근 동향 분석 시 get_current_korean_time으로 적절한 날짜 범위를 설정하세요)",
      schema: DatalabSearchSchema.shape,
    },
    {
      name: "datalab_shopping_category",
      title: "Naver Shopping Category Trends",
      description:
        "🛍️ STEP 2: Analyze shopping category trends over time. Use find_category first to get category codes. BUSINESS CASES: Market size analysis, seasonal trend identification, category performance comparison. EXAMPLE: Compare '패션의류' vs '화장품' trends over 6 months. For current period analysis, use get_current_korean_time to set proper date ranges. (네이버 쇼핑 카테고리별 트렌드 분석 - 먼저 find_category 도구로 카테고리 코드를 찾고, 현재 기간 분석시 get_current_korean_time으로 적절한 날짜 범위 설정)",
      schema: DatalabShoppingSchema.shape,
    },
    {
      name: "datalab_shopping_by_device",
      title: "Naver Shopping Trends by Device",
      description:
        "📱 Analyze shopping trends by device (PC vs Mobile). Use find_category first. BUSINESS CASES: Mobile commerce strategy, responsive design priority, device-specific campaigns. EXAMPLE: 'PC 사용자가 더 많이 구매하는 카테고리는?' For current device trends, use get_current_korean_time to set proper analysis period. (기기별 쇼핑 트렌드 분석 - 먼저 find_category 도구로 카테고리 코드를 찾고, 현재 기기 트렌드 분석시 get_current_korean_time으로 적절한 분석 기간 설정)",
      schema: DatalabShoppingDeviceSchema.pick({
        startDate: true,
        endDate: true,
        timeUnit: true,
        category: true,
        device: true,
      }).shape,
    },
    {
      name: "datalab_shopping_by_gender",
      title: "Naver Shopping Trends by Gender",
      description:
        "👥 Analyze shopping trends by gender (Male vs Female). Use find_category first. BUSINESS CASES: Gender-targeted marketing, product positioning, demographic analysis. EXAMPLE: '화장품 쇼핑에서 남녀 비율은?' For current gender trends, use get_current_korean_time to set proper analysis period. (성별 쇼핑 트렌드 분석 - 먼저 find_category 도구로 카테고리 코드를 찾고, 현재 성별 트렌드 분석시 get_current_korean_time으로 적절한 분석 기간 설정)",
      schema: DatalabShoppingGenderSchema.pick({
        startDate: true,
        endDate: true,
        timeUnit: true,
        category: true,
        gender: true,
      }).shape,
    },
    {
      name: "datalab_shopping_by_age",
      title: "Naver Shopping Trends by Age",
      description:
        "👶👦👨👴 Analyze shopping trends by age groups (10s, 20s, 30s, 40s, 50s, 60s+). Use find_category first. BUSINESS CASES: Age-targeted products, generational preferences, lifecycle marketing. EXAMPLE: '개발 도구는 어느 연령대가 많이 구매하나?' For current age trends, use get_current_korean_time to set proper analysis period. (연령별 쇼핑 트렌드 - 먼저 find_category 도구로 카테고리 코드를 찾고, 현재 연령 트렌드 분석시 get_current_korean_time으로 적절한 분석 기간 설정)",
      schema: DatalabShoppingAgeSchema.pick({
        startDate: true,
        endDate: true,
        timeUnit: true,
        category: true,
        ages: true,
      }).shape,
    },
    {
      name: "datalab_shopping_keywords",
      title: "Naver Shopping Keyword Comparison",
      description:
        "🔍 Compare specific keywords within a shopping category. Use find_category first. BUSINESS CASES: Product keyword optimization, competitor analysis, search trend identification. EXAMPLE: Within '패션' category, compare '원피스' vs '자켓' vs '드레스' trends. For current keyword trends, use get_current_korean_time to set proper analysis period. (카테고리 내 키워드 비교 - 먼저 find_category 도구로 카테고리 코드를 찾고, 현재 키워드 트렌드 분석시 get_current_korean_time으로 적절한 분석 기간 설정)",
      schema: DatalabShoppingKeywordsSchema.shape,
    },
    {
      name: "datalab_shopping_keyword_by_device",
      title: "Naver Keyword Trends by Device",
      description:
        "📱🔍 Analyze keyword performance by device within shopping categories. Use find_category first to get category codes. Perfect for understanding mobile vs desktop shopping behavior for specific products. (쇼핑 키워드 기기별 트렌드 - 먼저 find_category 도구로 카테고리 코드를 찾으세요)",
      schema: DatalabShoppingKeywordDeviceSchema.shape,
    },
    {
      name: "datalab_shopping_keyword_by_gender",
      title: "Naver Keyword Trends by Gender",
      description:
        "👥🔍 Analyze keyword performance by gender within shopping categories. Use find_category first to get category codes. Essential for gender-targeted marketing and product positioning strategies. (쇼핑 키워드 성별 트렌드 - 먼저 find_category 도구로 카테고리 코드를 찾으세요)",
      schema: DatalabShoppingKeywordGenderSchema.shape,
    },
    {
      name: "datalab_shopping_keyword_by_age",
      title: "Naver Keyword Trends by Age",
      description:
        "👶👦👨👴🔍 Analyze keyword performance by age groups within shopping categories. Use find_category first to get category codes. Perfect for age-targeted marketing and understanding generational shopping preferences. (쇼핑 키워드 연령별 트렌드 - 먼저 find_category 도구로 카테고리 코드를 찾으세요)",
      schema: DatalabShoppingKeywordAgeSchema.shape,
    },
  ];

  datalabTools.forEach(
    ({ name, title, description, schema, annotations }) => {
      server.registerTool(
        name,
        {
          title,
          description,
          inputSchema: schema as any,
          annotations: {
            readOnlyHint: true,
            openWorldHint: true,
            ...annotations,
          },
        },
        async (args) => {
          const result = await datalabToolHandlers[name as keyof typeof datalabToolHandlers](args);
          return {
            content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
          };
        }
      );
    }
  );
}
