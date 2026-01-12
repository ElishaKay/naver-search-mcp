import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerSearchTools } from "./search-tools.js";
import { registerDatalabTools } from "./datalab-tools.js";
import { registerCategoryTools } from "./category-tools.js";

/**
 * MCP 서버에 모든 도구 카테고리를 등록합니다.
 *
 * 이것은 도구 등록을 위한 메인 진입점으로, 세 가지 도구 카테고리를 집계합니다:
 * - **검색 도구** (11개): 웹, 뉴스, 블로그, 쇼핑, 이미지, 지식iN, 도서, 백과사전, 학술, 지역, 카페
 * - **데이터랩 도구** (9개): 검색 트렌드, 카테고리 트렌드, 기기/성별/연령 분석
 * - **카테고리 도구** (1개): 쇼핑 카테고리 검색기
 *
 * 총계: 서버에 21개 도구가 등록됩니다.
 *
 * @param server - 모든 도구를 등록할 McpServer 인스턴스
 *
 * @example
 * ```ts
 * import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
 * import { registerAllTools } from "./registrars/tools/index.js";
 *
 * const server = new McpServer({ name: "test", version: "1.0.0" });
 * registerAllTools(server);
 * // 이제 모든 21개 도구가 등록되어 사용 가능합니다
 * ```
 *
 * @remarks
 * 이 함수는 배럴(barrel) 패턴을 사용하여 모든 도구 등록을 집계합니다.
 * 개별 등록기 함수는 더 세밀한 제어를 위해 직접 호출할 수도 있습니다.
 */
export function registerAllTools(server: McpServer): void {
  registerSearchTools(server);
  registerDatalabTools(server);
  registerCategoryTools(server);
}
