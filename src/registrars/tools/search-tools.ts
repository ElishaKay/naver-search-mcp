import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SearchArgsSchema, NaverLocalSearchParamsSchema } from "../../schemas/search.schemas.js";
import { searchToolHandlers } from "../../handlers/search.handlers.js";

/**
 * 네이버 검색 도구 등록을 위한 메타데이터 인터페이스
 *
 * MCP 서버에 검색 도구를 등록하기 위해 필요한 구조를 정의합니다.
 *
 * @property name - 고유 도구 식별자 (예: "search_webkr")
 * @property title - 사용자에게 표시할 이름
 * @property description - 도구 사용법을 포함한 상세 설명
 * @property schema - 입력 유효성 검사를 위한 Zod 스키마
 * @property annotations - MCP 프로토콜 힌트 (readOnlyHint, openWorldHint)
 *
 * @example
 * ```ts
 * const tool: SearchToolMetadata = {
 *   name: "search_webkr",
 *   title: "Naver Web Search",
 *   description: "한국 웹문서 검색...",
 *   schema: SearchArgsSchema.shape,
 * };
 * ```
 */
interface SearchToolMetadata {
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
 * MCP 서버에 모든 네이버 검색 도구를 등록합니다.
 *
 * 이 함수는 다양한 네이버 서비스를 위한 11개 검색 도구를 등록합니다:
 * - 웹문서, 뉴스, 블로그, 쇼핑, 이미지
 * - 지식iN Q&A, 도서, 백과사전, 학술 논문
 * - 로컬 비즈니스, 카페 글
 *
 * 각 도구는 다음과 함께 등록됩니다:
 * - 고유 이름과 표시 제목
 * - 상세 설명 (한국/영어 이중 언어)
 * - 입력 유효성 검사 스키마
 * - MCP 프로토콜 어노테이션
 *
 * 도구는 자동으로 searchToolHandlers의 해당 핸들러에게 위임합니다.
 *
 * @param server - 도구를 등록할 McpServer 인스턴스
 *
 * @example
 * ```ts
 * import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
 * import { registerSearchTools } from "./registrars/tools/search-tools.js";
 *
 * const server = new McpServer({ name: "test", version: "1.0.0" });
 * registerSearchTools(server);
 * // 11개 검색 도구가 서버에 등록됩니다
 * ```
 */
export function registerSearchTools(server: McpServer): void {
  const searchTools: SearchToolMetadata[] = [
    {
      name: "search_webkr",
      title: "Naver Web Search",
      description:
        "🌐 Search Korean web documents and general content. Comprehensive search across Korean websites and online content. Find articles, information, and documents from various Korean sources. For recent content or 'today's results', use get_current_korean_time first. (네이버 웹문서 검색 - 한국 웹사이트 종합 검색, 최근 콘텐츠나 오늘 결과를 찾을 때는 먼저 get_current_korean_time으로 현재 시간을 확인하세요)",
      schema: SearchArgsSchema.shape,
    },
    {
      name: "search_news",
      title: "Naver News Search",
      description:
        "📰 Search latest Korean news articles from major outlets. Perfect for current events, breaking news, and recent developments. Covers politics, economy, society, and international news. For today's news or current events, use get_current_korean_time first to understand what 'today' means. (네이버 뉴스 검색 - 최신 뉴스와 시사 정보, 오늘 뉴스를 찾을 때는 먼저 get_current_korean_time으로 현재 시간을 확인하세요)",
      schema: SearchArgsSchema.shape,
    },
    {
      name: "search_blog",
      title: "Naver Blog Search",
      description:
        "✍️ Search personal blogs and reviews for authentic user experiences. Great for product reviews, personal stories, detailed tutorials, and real user opinions. Find genuine Korean perspectives. For recent posts or 'today's content', use get_current_korean_time first. (네이버 블로그 검색 - 실제 사용자 후기와 개인적 경험, 최근 글이나 오늘 내용을 찾을 때는 먼저 get_current_korean_time으로 현재 시간을 확인하세요)",
      schema: SearchArgsSchema.shape,
    },
    {
      name: "search_shop",
      title: "Naver Shopping Search",
      description:
        "🛒 Search Naver Shopping for products, prices, and shopping deals. Compare prices across vendors, find product specifications, and discover shopping trends in Korea. For current deals or today's specials, use get_current_korean_time first. (네이버 쇼핑 검색 - 상품 정보와 가격 비교, 현재 할인이나 오늘 특가를 찾을 때는 먼저 get_current_korean_time으로 현재 시간을 확인하세요)",
      schema: SearchArgsSchema.shape,
    },
    {
      name: "search_image",
      title: "Naver Image Search",
      description:
        "🖼️ Search for images with Korean context and relevance. Find visual content, infographics, charts, and photos related to your search terms. Great for visual research and content discovery. For recent images or current visual content, use get_current_korean_time first. (네이버 이미지 검색 - 시각적 컨텐츠 발견, 최근 이미지나 현재 시각 자료를 찾을 때는 먼저 get_current_korean_time으로 현재 시간을 확인하세요)",
      schema: SearchArgsSchema.shape,
    },
    {
      name: "search_kin",
      title: "Naver KnowledgeiN Search",
      description:
        "❓ Search Naver KnowledgeiN for Q&A and community-driven answers. Find solutions to problems, get expert advice, and discover community insights on various topics. For recent questions or current discussions, use get_current_korean_time first. (네이버 지식iN 검색 - 질문과 답변, 커뮤니티 지식, 최근 질문이나 현재 토론을 찾을 때는 먼저 get_current_korean_time으로 현재 시간을 확인하세요)",
      schema: SearchArgsSchema.shape,
    },
    {
      name: "search_book",
      title: "Naver Book Search",
      description:
        "📚 Search for books, publications, and literary content. Find book reviews, author information, publication details, and reading recommendations in Korean literature and translated works. For new releases or current bestsellers, use get_current_korean_time first. (네이버 책 검색 - 도서 정보와 서평, 신간도서나 현재 베스트셀러를 찾을 때는 먼저 get_current_korean_time으로 현재 시간을 확인하세요)",
      schema: SearchArgsSchema.shape,
    },
    {
      name: "search_encyc",
      title: "Naver Encyclopedia Search",
      description:
        "📖 Search Naver Encyclopedia for authoritative knowledge and definitions. Best for academic research, getting reliable information, and understanding Korean concepts and terminology. For current definitions or recent updates, use get_current_korean_time for context. (네이버 지식백과 검색 - 신뢰할 수 있는 정보와 정의, 현재 정의나 최근 업데이트를 찾을 때는 get_current_korean_time으로 상황을 파악하세요)",
      schema: SearchArgsSchema.shape,
    },
    {
      name: "search_academic",
      title: "Naver Academic Search",
      description:
        "🎓 Search academic papers, research documents, and scholarly content. Access Korean academic resources, research papers, theses, and professional publications. For recent publications or current research, use get_current_korean_time first. (네이버 전문자료 검색 - 학술 논문과 전문 자료, 최근 발표나 현재 연구를 찾을 때는 먼저 get_current_korean_time으로 현재 시간을 확인하세요)",
      schema: SearchArgsSchema.shape,
    },
    {
      name: "search_local",
      title: "Naver Local Search",
      description:
        "📍 Search for local businesses, restaurants, and places in Korea. Find location information, reviews, contact details, and business hours for Korean establishments. For current business hours or today's availability, use get_current_korean_time first. (네이버 지역 검색 - 지역 업체와 장소 정보, 현재 영업시간이나 오늘 이용 가능 여부를 확인할 때는 먼저 get_current_korean_time으로 현재 시간을 확인하세요)",
      schema: NaverLocalSearchParamsSchema.shape,
    },
    {
      name: "search_cafearticle",
      title: "Naver Cafe Search",
      description:
        "☕ Search Naver Cafe articles for community discussions and specialized content. Find niche communities, hobby groups, and specialized discussions on various topics. For recent discussions or current community topics, use get_current_korean_time first. (네이버 카페글 검색 - 커뮤니티 토론과 전문 정보, 최근 논의나 현재 커뮤니티 주제를 찾을 때는 먼저 get_current_korean_time으로 현재 시간을 확인하세요)",
      schema: SearchArgsSchema.shape,
    },
  ];

  searchTools.forEach(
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
          const result = await searchToolHandlers[name as keyof typeof searchToolHandlers](args);
          return {
            content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
          };
        }
      );
    }
  );
}
