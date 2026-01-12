import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

/**
 * 리소스 메타데이터 인터페이스
 *
 * MCP 서버에 리소스를 등록하기 위해 필요한 구조를 정의합니다.
 *
 * @property name - 고유 리소스 식별자
 * @property uri - 리소스 URI
 * @property description - 리소스 설명
 * @property mimeType - 리소스 MIME 타입
 * @property handler - 리소스 데이터를 반환하는 함수
 */
interface ResourceMetadata {
  name: string;
  uri: string;
  description: string;
  mimeType: string;
  handler: () => any;
}

/**
 * MCP 서버에 모든 서버 정보 리소스를 등록합니다.
 *
 * 이 함수는 서버 정보를 제공하기 위한 2개 리소스를 등록합니다:
 * - server_info: 서버 기능 및 메타데이터
 * - api_endpoints: 사용 가능한 API 엔드포인트 목록
 *
 * 각 리소스는 다음과 함께 등록됩니다:
 * - 고유 이름과 URI
 * - 상세 설명
 * - JSON 형식의 데이터 핸들러
 *
 * @param server - 리소스를 등록할 McpServer 인스턴스
 *
 * @example
 * ```ts
 * import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
 * import { registerAllResources } from "./registrars/resources/resources.js";
 *
 * const server = new McpServer({ name: "test", version: "1.0.0" });
 * registerAllResources(server);
 * // 2개 리소스가 서버에 등록됩니다
 * ```
 */
export function registerAllResources(server: McpServer): void {
  // Server info resource
  server.resource(
    "server_info",
    "naver-search://info",
    {
      description: "Naver Search MCP Server information and capabilities",
      mimeType: "application/json",
    },
    async () => {
      return {
        contents: [
          {
            uri: "naver-search://info",
            mimeType: "application/json",
            text: JSON.stringify(
              {
                name: "Naver Search MCP Server",
                version: "1.0.47",
                description:
                  "MCP server providing access to Naver Search and DataLab APIs",
                capabilities: {
                  search: [
                    "web",
                    "news",
                    "blog",
                    "shop",
                    "image",
                    "kin",
                    "book",
                    "encyc",
                    "academic",
                    "local",
                    "cafearticle",
                  ],
                  datalab: [
                    "search_trends",
                    "shopping_category",
                    "shopping_device",
                    "shopping_gender",
                    "shopping_age",
                    "shopping_keywords",
                  ],
                  utilities: ["find_category"],
                },
                documentation: "https://developers.naver.com/docs/search/blog/",
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // API endpoints resource
  server.resource(
    "api_endpoints",
    "naver-search://endpoints",
    {
      description: "List of available Naver API endpoints and their purposes",
      mimeType: "application/json",
    },
    async () => {
      return {
        contents: [
          {
            uri: "naver-search://endpoints",
            mimeType: "application/json",
            text: JSON.stringify(
              {
                search_apis: {
                  webkr: {
                    endpoint: "https://openapi.naver.com/v1/search/webkr.json",
                    description: "Korean web document search",
                  },
                  news: {
                    endpoint: "https://openapi.naver.com/v1/search/news.json",
                    description: "News article search",
                  },
                  blog: {
                    endpoint: "https://openapi.naver.com/v1/search/blog.json",
                    description: "Blog post search",
                  },
                  shop: {
                    endpoint: "https://openapi.naver.com/v1/search/shop.json",
                    description: "Shopping product search",
                  },
                  image: {
                    endpoint: "https://openapi.naver.com/v1/search/image.json",
                    description: "Image search",
                  },
                  kin: {
                    endpoint: "https://openapi.naver.com/v1/search/kin.json",
                    description: "KnowledgeiN Q&A search",
                  },
                  book: {
                    endpoint: "https://openapi.naver.com/v1/search/book.json",
                    description: "Book search",
                  },
                  encyc: {
                    endpoint: "https://openapi.naver.com/v1/search/encyc.json",
                    description: "Encyclopedia search",
                  },
                  doc: {
                    endpoint: "https://openapi.naver.com/v1/search/doc.json",
                    description: "Academic document search",
                  },
                  local: {
                    endpoint: "https://openapi.naver.com/v1/search/local.json",
                    description: "Local business search",
                  },
                  cafearticle: {
                    endpoint:
                      "https://openapi.naver.com/v1/search/cafearticle.json",
                    description: "Cafe article search",
                  },
                },
                datalab_apis: {
                  search: {
                    endpoint: "https://openapi.naver.com/v1/datalab/search",
                    description: "Search keyword trends",
                  },
                  shopping: {
                    endpoint:
                      "https://openapi.naver.com/v1/datalab/shopping/categories",
                    description: "Shopping category trends",
                  },
                },
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );
}
