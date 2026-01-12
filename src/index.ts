#!/usr/bin/env node
/**
 * Naver Search MCP Server - Main Entry Point
 *
 * A refactored modular architecture for better maintainability and extensibility.
 * This file serves as the slim entry point that exports key APIs and delegates
 * CLI execution to the bootstrap module.
 *
 * Architecture:
 * - server/ - Core server factory, configuration, and instance management
 * - registrars/ - Tool, prompt, and resource registration modules
 * - bootstrap/ - CLI entry point and lifecycle management
 */

// Public API exports
export {
  configSchema,
  type NaverSearchConfig,
} from "./server/config.schema.js";
export { createNaverSearchServer } from "./server/server.js";
export { resetServerInstance } from "./server/instance-manager.js";

// Default export for Smithery compatibility
export { default } from "./server/server.js";

// CLI entry point - bootstrap main when executed directly (conditional for Smithery compatibility)
const isSmitheryBuildOrScan =
  // Smithery가 번들/스캔 시 주입하는 환경 값이 있으면 무조건 auto-run 방지
  (typeof process !== "undefined" &&
    (process.env.SMITHERY ||
      process.env.SMITHERY_SCAN ||
      process.env.SMITHERY_BUILD)) ||
  (globalThis as any)?.SMITHERY === true;

const isMainModule =
  !isSmitheryBuildOrScan &&
  (process.argv[1]?.endsWith("index.js") ||
    process.argv[1]?.includes("naver-search-mcp") ||
    process.argv.some((arg) => arg.includes("naver-search-mcp")));

if (isMainModule) {
  import("./bootstrap/main.js").catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
  });
}
