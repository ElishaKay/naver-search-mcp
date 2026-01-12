import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { NaverSearchConfig } from "./config.schema.js";
import { NaverSearchClient } from "../clients/naver-search.client.js";
import { clearCategoriesCache } from "../handlers/category.handlers.js";

/**
 * 메모리 누수 방지를 위한 전역 서버 인스턴스
 * 모듈 레벨 싱글톤 패턴 사용
 * @internal
 */
let globalServerInstance: McpServer | null = null;

/**
 * 설정 변경 감지를 위한 현재 서버 설정
 * @internal
 */
let currentConfig: NaverSearchConfig | null = null;

/**
 * 서버 인스턴스를 리셋하고 모든 연관 리소스를 정리합니다.
 *
 * 이 함수는 메모리 누수 방지를 위한 완전한 정리를 수행합니다:
 * - 네이버 API 클라이언트 싱글톤 파괴
 * - 카테고리 캐시 정리
 * - 서버 인스턴스와 설정을 null로 리셋
 *
 * 디버깅 목적으로 정리 작업을 stderr에 기록합니다.
 *
 * @example
 * ```ts
 * // 설정 변경 또는 서버 종료 시 호출
 * resetServerInstance();
 * ```
 */
export function resetServerInstance(): void {
  if (globalServerInstance) {
    // 클라이언트 인스턴스 정리 (Destroy client instance)
    NaverSearchClient.destroyInstance();

    // 카테고리 캐시 정리 (Clear category cache)
    clearCategoriesCache();

    globalServerInstance = null;
    currentConfig = null;

    console.error("Server instance and resources cleaned up");
  }
}

/**
 * 제공된 설정이 현재 활성 설정과 다른지 확인합니다.
 *
 * 서버 인스턴스 리셋이 필요한 자격 증명 변경을 감지하기 위해
 * NAVER_CLIENT_ID와 NAVER_CLIENT_SECRET 값을 비교합니다.
 *
 * @param newConfig - 현재 설정과 비교할 새 설정
 * @returns 설정이 변경되었거나 현재 설정이 없으면 `true`, 그렇지 않으면 `false`
 *
 * @example
 * ```ts
 * if (isConfigChanged(newConfig)) {
 *   resetServerInstance();
 * }
 * ```
 */
export function isConfigChanged(newConfig: NaverSearchConfig): boolean {
  if (!currentConfig) return true;
  return (
    currentConfig.NAVER_CLIENT_ID !== newConfig.NAVER_CLIENT_ID ||
    currentConfig.NAVER_CLIENT_SECRET !== newConfig.NAVER_CLIENT_SECRET
  );
}

/**
 * 존재하는 경우 현재 서버 인스턴스를 반환합니다.
 *
 * @returns 활성 McpServer 인스턴스 또는 없으면 null
 *
 * @example
 * ```ts
 * const server = getServerInstance();
 * if (server) {
 *   // 서버가 이미 초기화됨
 * }
 * ```
 */
export function getServerInstance(): McpServer | null {
  return globalServerInstance;
}

/**
 * 활성 서버 인스턴스에서 사용하는 현재 설정을 반환합니다.
 *
 * @returns 현재 설정 객체 또는 서버가 실행 중이지 않으면 null
 *
 * @example
 * ```ts
 * const config = getCurrentConfig();
 * console.log(`Client ID: ${config?.NAVER_CLIENT_ID}`);
 * ```
 */
export function getCurrentConfig(): NaverSearchConfig | null {
  return currentConfig;
}

/**
 * 서버 인스턴스와 연관 설정을 저장합니다.
 *
 * 이 함수는 싱글톤 재사용과 설정 변경 감지를 활성화하기 위해
 * 성공적인 서버 생성 후 호출되어야 합니다.
 *
 * @param server - 저장할 McpServer 인스턴스
 * @param config - 이 서버와 연관된 설정 객체
 *
 * @example
 * ```ts
 * const server = new McpServer({ name: "test", version: "1.0.0" });
 * setServerInstance(server, validatedConfig);
 * ```
 */
export function setServerInstance(
  server: McpServer,
  config: NaverSearchConfig
): void {
  globalServerInstance = server;
  currentConfig = config;
}
