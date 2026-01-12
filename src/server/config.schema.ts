import { z } from "zod";

/**
 * Naver Search MCP Server용 설정 스키마
 * Smithery 통합 및 환경 변수 검증에 사용됩니다
 */
export const configSchema = z.object({
  NAVER_CLIENT_ID: z.string().describe("Naver API Client ID"),
  NAVER_CLIENT_SECRET: z.string().describe("Naver API Client Secret"),
  // 선택적 설정
  defaultDisplayCount: z
    .number()
    .min(1)
    .max(100)
    .optional()
    .default(10)
    .describe("표시할 검색 결과의 기본 개수 (1-100)"),
  language: z
    .enum(["ko", "en"])
    .optional()
    .default("ko")
    .describe("선호 응답 언어 (ko: 한국어, en: 영어)"),
  enableTrendAnalysis: z
    .boolean()
    .optional()
    .default(true)
    .describe("네이버 데이터랩 트렌드 분석 도구 활성화"),
});

export type NaverSearchConfig = z.infer<typeof configSchema>;
