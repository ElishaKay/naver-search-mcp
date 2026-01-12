import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { configSchema } from "../server/config.schema.js";
import { createNaverSearchServer } from "../server/server.js";
import { resetServerInstance } from "../server/instance-manager.js";

/**
 * 서버의 우아한 종료(shutdown)를 위한 핸들러를 등록합니다.
 *
 * 이 함수는 다양한 종료 시나리오에 대한 이벤트 리스너를 설정합니다:
 * - 트랜스포트 종료 (클라이언트 연결 해제)
 * - 트랜스포트 오류 (통신 실패)
 * - 표준 입력 종료 (파이프 닫힘)
 * - OS 시그널 (SIGINT, SIGTERM)
 *
 * 종료 프로세스:
 * 1. 플래그를 통해 중복 종료 방지
 * 2. 서버 연결 종료
 * 3. resetServerInstance()를 통한 리소스 정리
 * 4. 적절한 종료 코드로 프로세스 종료
 *
 * @param params - 서버와 트랜스포트 인스턴스
 * @param params.server - 종료할 McpServer 인스턴스
 * @param params.transport - 모니터링할 트랜스포트 계층
 *
 * @example
 * ```ts
 * registerShutdownHandlers({
 *   server: serverFactory,
 *   transport: new StdioServerTransport()
 * });
 * ```
 */
function registerShutdownHandlers({
  server,
  transport,
}: {
  server: ReturnType<typeof createNaverSearchServer>;
  transport: StdioServerTransport;
}): void {
  let shuttingDown = false;

  /**
   * 서버의 우아한 종료(graceful shutdown)를 수행합니다.
   *
   * @param reason - 종료가 발생하는 이유에 대한 설명
   * @param exitCode - 프로세스 종료 코드 (성공: 0, 오류: 1)
   */
  const shutdown = async (reason: string, exitCode = 0) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.error(`Shutting down: ${reason}`);

    try {
      await server.close();
    } catch (error) {
      console.error("Error while closing server:", error);
    } finally {
      resetServerInstance();
    }

    process.exit(exitCode);
  };

  // Handle transport closure (client disconnect)
  transport.onclose = () => {
    void shutdown("transport closed");
  };

  // Handle transport errors (communication failures)
  transport.onerror = (error) => {
    console.error("Transport error:", error);
    void shutdown("transport error", 1);
  };

  // Handle stdin closure (pipe closed)
  const handleStdinClosed = () => {
    void shutdown("stdin closed");
  };

  process.stdin.once("end", handleStdinClosed);
  process.stdin.once("close", handleStdinClosed);

  // Handle OS signals (Ctrl+C, kill command)
  process.once("SIGINT", () => void shutdown("SIGINT"));
  process.once("SIGTERM", () => void shutdown("SIGTERM"));
}

/**
 * Naver Search MCP Server 실행을 위한 메인 진입점입니다.
 *
 * 이 함수는 완전한 서버 시작 시퀀스를 조율합니다:
 * 1. 환경 변수에서 설정 로드 (NAVER_CLIENT_ID, NAVER_CLIENT_SECRET)
 * 2. Zod 스키마를 사용한 설정 검증
 * 3. 팩토리 함수를 통한 서버 인스턴스 생성
 * 4. MCP 통신을 위한 stdio 트랜스포트 초기화
 * 5. 우아한 종료를 위한 종료 핸들러 등록
 * 6. 서버를 트랜스포트에 연결하고 서비스 시작
 *
 * @throws {Error} 필수 환경 변수가 누락된 경우
 * @throws {z.ZodError} 설정 검증이 실패한 경우
 * @throws {Error} 서버 연결이 실패한 경우
 *
 * @example
 * ```bash
 * # 필수 환경 변수 설정
 * export NAVER_CLIENT_ID="your_client_id"
 * export NAVER_CLIENT_SECRET="your_client_secret"
 *
 * # 서버 시작
 * npm start
 * ```
 */
export async function main(): Promise<void> {
  try {
    // Get config from environment variables - check for empty strings too
    const clientId = process.env.NAVER_CLIENT_ID?.trim();
    const clientSecret = process.env.NAVER_CLIENT_SECRET?.trim();

    if (!clientId || !clientSecret) {
      throw new Error(`Missing required environment variables:
        NAVER_CLIENT_ID: ${clientId ? "provided" : "missing"}
        NAVER_CLIENT_SECRET: ${clientSecret ? "provided" : "missing"}

        Please set these environment variables before running the server.`);
    }

    const config = {
      NAVER_CLIENT_ID: clientId,
      NAVER_CLIENT_SECRET: clientSecret,
    };

    // Validate config
    const validatedConfig = configSchema.parse(config);

    // Create server instance
    const serverFactory = createNaverSearchServer({ config: validatedConfig });

    // Create transport and run server
    const transport = new StdioServerTransport();

    registerShutdownHandlers({ server: serverFactory, transport });

    await serverFactory.connect(transport);
  } catch (error) {
    console.error("Error in main function:", error);
    throw error;
  }
}

/**
 * 이 모듈이 직접 실행될 때만 main 함수를 조건부로 실행합니다.
 *
 * 이 함수는 현재 프로세스가 독립형 CLI 명령으로 실행되는지
 * (모듈로 import되는 것과 대비되어) 감지합니다.
 *
 * 감지 로직은 다음을 확인합니다:
 * - argv[1]이 "index.js"로 끝나는지
 * - argv[1]이 "naver-search-mcp"를 포함하는지
 * - 어떤 argv가 "naver-search-mcp"를 포함하는지
 *
 * 이를 통해 다음과 같은 방식으로 실행될 때만 서버가 시작됩니다:
 * - `node dist/index.js`
 * - `npm start`
 * - `npx @smithery/cli dev`
 *
 * 하지만 Smithery 번들링 중에는 import되더라도 시작되지 않습니다.
 *
 * @example
 * ```ts
 * // 모듈 평가 시점에 자동으로 호출됨
 * runMainIfNeeded();
 * ```
 */
function runMainIfNeeded(): void {
  const isSmitheryBuildOrScan =
    (typeof process !== "undefined" &&
      (process.env.SMITHERY ||
        process.env.SMITHERY_SCAN ||
        process.env.SMITHERY_BUILD)) ||
    (globalThis as any)?.SMITHERY === true;

  if (isSmitheryBuildOrScan) {
    return;
  }

  // Check if running as main module - simplified for Smithery compatibility
  const isMainModule =
    process.argv[1].endsWith("index.js") ||
    process.argv[1].includes("naver-search-mcp") ||
    process.argv.some((arg) => arg.includes("naver-search-mcp"));

  if (isMainModule) {
    main().catch((error) => {
      console.error("Server failed to start:", error);
      process.exit(1);
    });
  }
}

// Run main if executed directly
runMainIfNeeded();
