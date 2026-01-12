import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

/**
 * 프롬프트 메타데이터 인터페이스
 *
 * MCP 서버에 프롬프트를 등록하기 위해 필요한 구조를 정의합니다.
 *
 * @property name - 고유 프롬프트 식별자
 * @property description - 프롬프트 설명
 * @property content - 프롬프트 내용
 */
interface PromptMetadata {
  name: string;
  description: string;
  content: string;
}

/**
 * MCP 서버에 모든 내장 프롬프트를 등록합니다.
 *
 * 이 함수는 일반 워크플로우를 위한 3개 내장 프롬프트를 등록합니다:
 * - korean_search_guide: 네이버 검색 가이드 및 모범 사례
 * - trend_analysis_workflow: 데이터랩 트렌드 분석 워크플로우
 * - market_research: 시장 조사 프레임워크
 *
 * 각 프롬프트는 다음과 함께 등록됩니다:
 * - 고유 이름
 * - 상세 설명
 * - 마크다운 형식의 가이드 내용
 *
 * @param server - 프롬프트를 등록할 McpServer 인스턴스
 *
 * @example
 * ```ts
 * import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
 * import { registerAllPrompts } from "./registrars/prompts/prompts.js";
 *
 * const server = new McpServer({ name: "test", version: "1.0.0" });
 * registerAllPrompts(server);
 * // 3개 프롬프트가 서버에 등록됩니다
 * ```
 */
export function registerAllPrompts(server: McpServer): void {
  const prompts: PromptMetadata[] = [
    {
      name: "korean_search_guide",
      description:
        "Guide for effectively searching Korean content using Naver Search APIs. Provides best practices and tips for each search type.",
      content: `# Naver Search Guide

## Available Search Types
1. **Web Search (search_webkr)**: General Korean web documents
2. **News Search (search_news)**: Latest Korean news articles
3. **Blog Search (search_blog)**: Personal blogs and reviews
4. **Shopping Search (search_shop)**: Products and price comparison
5. **Image Search (search_image)**: Visual content
6. **KnowledgeiN (search_kin)**: Q&A community answers
7. **Book Search (search_book)**: Books and publications
8. **Encyclopedia (search_encyc)**: Authoritative knowledge
9. **Academic (search_academic)**: Research papers
10. **Local Search (search_local)**: Places and businesses
11. **Cafe Search (search_cafearticle)**: Community discussions

## Tips for Better Results
- Use Korean keywords for best results
- Combine multiple search types for comprehensive research
- Use sort options: 'sim' (relevance) or 'date' (recency)
- Adjust display count (1-100) based on needs

## Example Queries
- News: "삼성전자 실적" (Samsung Electronics earnings)
- Shopping: "아이폰 15 케이스" (iPhone 15 case)
- Local: "강남역 맛집" (Gangnam station restaurants)`,
    },
    {
      name: "trend_analysis_workflow",
      description:
        "Step-by-step workflow for analyzing shopping and search trends using Naver DataLab. Includes category finding and trend comparison.",
      content: `# Naver DataLab Trend Analysis Workflow

## Step 1: Find Category Codes
Use \`find_category\` tool with Korean search terms:
- Example: find_category("패션") → Returns category codes

## Step 2: Analyze Trends
Choose the appropriate analysis tool:
- **datalab_search**: Compare search keyword trends
- **datalab_shopping_category**: Category-level trends
- **datalab_shopping_by_device**: PC vs Mobile trends
- **datalab_shopping_by_gender**: Male vs Female trends
- **datalab_shopping_by_age**: Age group trends
- **datalab_shopping_keywords**: Keyword comparison within category

## Step 3: Set Date Range
- Use 'today' keyword in date parameters for current date
- Recommended periods: 1 month, 3 months, 6 months, 1 year
- Time units: 'date' (daily), 'week' (weekly), 'month' (monthly)

## Example Analysis
1. find_category("화장품")
2. datalab_shopping_category with category code
3. datalab_shopping_by_gender for gender insights
4. datalab_shopping_by_age for age group analysis`,
    },
    {
      name: "market_research",
      description:
        "Comprehensive market research prompt combining multiple Naver search and trend analysis tools for business intelligence.",
      content: `# Market Research with Naver APIs

## Research Framework

### 1. Market Overview
- Use search_news for industry news and updates
- Use search_webkr for general market information
- Use search_encyc for industry definitions

### 2. Consumer Insights
- Use search_blog for real user reviews and experiences
- Use search_kin for common consumer questions
- Use search_cafearticle for community discussions

### 3. Competitive Analysis
- Use search_shop for product comparisons
- Use datalab_shopping_keywords for keyword competition
- Use datalab_shopping_category for category trends

### 4. Demographic Analysis
- Use datalab_shopping_by_age for age preferences
- Use datalab_shopping_by_gender for gender preferences
- Use datalab_shopping_by_device for device usage

### 5. Trend Analysis
- Use datalab_search for search trend patterns
- Compare multiple keywords over time
- Identify seasonal patterns

## Output Recommendations
- Summarize findings with data points
- Include trend visualizations where possible
- Provide actionable insights`,
    },
  ];

  prompts.forEach(({ name, description, content }) => {
    server.prompt(name, description, async () => {
      return {
        messages: [
          {
            role: "user" as const,
            content: {
              type: "text" as const,
              text: content,
            },
          },
        ],
      };
    });
  });
}
