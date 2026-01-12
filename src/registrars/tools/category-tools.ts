import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { FindCategorySchema } from "../../schemas/category.schemas.js";
import { findCategoryHandler } from "../../handlers/category.handlers.js";

/**
 * MCP 서버에 카테고리 검색 도구를 등록합니다.
 *
 * 이 함수는 쇼핑 카테고리 검색을 위한 도구를 등록합니다:
 * - find_category: 한국어 검색어로 쇼핑 카테고리를 찾는 도구
 *
 * 등록된 도구는 다음 기능을 제공합니다:
 * - 한국어 검색어로 카테고리 검색 (예: 패션, 화장품, 가전제품)
 * - 데이터랩 도구 사용에 필요한 카테고리 코드 제공
 * - 퍼지 매칭을 통한 유사 카테고리 자동 검색
 *
 * 도구는 자동으로 findCategoryHandler에게 위임합니다.
 *
 * @param server - 도구를 등록할 McpServer 인스턴스
 *
 * @example
 * ```ts
 * import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
 * import { registerCategoryTools } from "./registrars/tools/category-tools.js";
 *
 * const server = new McpServer({ name: "test", version: "1.0.0" });
 * registerCategoryTools(server);
 * // 카테고리 검색 도구가 서버에 등록됩니다
 * ```
 */
export function registerCategoryTools(server: McpServer): void {
  server.registerTool(
    "find_category",
    {
      title: "Naver Category Finder",
      description:
        "🚀 STEP 1: Find shopping categories with Korean search terms. Search in KOREAN (패션, 화장품, 가전제품, etc.) to find category codes needed for datalab tools. Smart fuzzy matching finds similar categories even with partial matches. (카테고리 검색: 한국어로 검색하여 데이터랩 분석에 필요한 카테고리 코드를 찾아주는 필수 도구)",
      inputSchema: FindCategorySchema.shape as any,
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async (args) => {
      const result = await findCategoryHandler(args);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
      };
    }
  );
}
