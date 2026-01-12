import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { NaverSearchConfig } from "./config.schema.js";
import { NaverSearchClient } from "../clients/naver-search.client.js";
import {
  isConfigChanged,
  resetServerInstance,
  setServerInstance,
  getServerInstance,
} from "./instance-manager.js";
import { registerAllTools } from "../registrars/tools/index.js";
import { registerAllPrompts } from "../registrars/prompts/index.js";
import { registerAllResources } from "../registrars/resources/index.js";

/**
 * Naver Search MCP Server 인스턴스를 생성하고 구성합니다.
 *
 * 이 팩토리 함수는 싱글톤 패턴을 구현하여 설정당 하나의 서버
 * 인스턴스만 존재하도록 하여 메모리 누수와 리소스 낭비를 방지합니다.
 *
 * 함수 동작:
 * 1. 설정 변경 확인 및 필요시 리셋
 * 2. 사용 가능한 경우 기존 인스턴스 반환 (싱글톤 패턴)
 * 3. 모든 도구, 프롬프트, 리소스로 새 MCP 서버 생성
 * 4. 제공된 자격 증명으로 네이버 API 클라이언트 초기화
 * 5. 재사용을 위해 인스턴스 캐싱
 *
 * @param config - NAVER_CLIENT_ID와 NAVER_CLIENT_SECRET을 포함한 서버 설정
 * @returns 트랜스포트 연결을 위한 기본 McpServer 인스턴스
 *
 * @example
 * ```ts
 * const server = createNaverSearchServer({
 *   config: {
 *     NAVER_CLIENT_ID: "your_client_id",
 *     NAVER_CLIENT_SECRET: "your_client_secret",
 *   }
 * });
 * await server.connect(new StdioServerTransport());
 * ```
 *
 * @remarks
 * - 서버 인스턴스는 동일한 설정에 대해 캐시되어 재사용됩니다
 * - 설정 변경 시 자동 정리 및 재초기화가 트리거됩니다
 * - 모든 도구(21개), 프롬프트(3개), 리소스(2개)가 자동으로 등록됩니다
 */
export function createNaverSearchServer({
  config,
}: {
  config: NaverSearchConfig;
}) {
  // 설정이 변경된 경우 기존 인스턴스 정리
  // Reset existing instance if configuration has changed
  if (getServerInstance() && isConfigChanged(config)) {
    console.error("Configuration changed, resetting server instance");
    resetServerInstance();
  }

  // Reuse existing server instance to prevent memory leaks
  const existingInstance = getServerInstance();
  if (existingInstance) {
    return existingInstance;
  }

  // Create a new MCP server only once
  const server = new McpServer({
    name: "naver-search",
    version: "1.0.44",
  });

  // Initialize Naver client with config
  const client = NaverSearchClient.getInstance();
  client.initialize({
    clientId: config.NAVER_CLIENT_ID,
    clientSecret: config.NAVER_CLIENT_SECRET,
  });

  // Register all tools (search, datalab, category)
  registerAllTools(server);

  // Register all prompts (guides, workflows, market research)
  registerAllPrompts(server);

  // Register all resources (server info, API endpoints)
  registerAllResources(server);

  // Cache the server instance and config
  setServerInstance(server, config);

  return server.server;
}

/**
 * Smithery 호환성을 위한 기본 내보내기(default export).
 *
 * Smithery 배포에는 MCP 서버 번들의 진입점으로 작동하는
 * 기본 내보내기가 필요합니다.
 *
 * @example
 * ```ts
 * import createServer from "./server/server.js";
 * const server = createServer({ config: myConfig });
 * ```
 */
export default createNaverSearchServer;
