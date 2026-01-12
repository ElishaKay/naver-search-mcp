# Naver Search MCP Server - 아키텍처

## 개요

이 MCP 서버는 깔끔하고 모듈화된 아키텍처를 통해 Naver Search와 DataLab API에 접근할 수 있게 해줍니다. 서버는 984줄의 단일체 진입점에서 잘 정리되고 유지보수 가능한 구조로 리팩토링되었습니다.

## 디렉토리 구조

```
src/
├── index.ts                    # 메인 진입점 (25줄)
│
├── server/                     # 핵심 서버 기능
│   ├── config.schema.ts        # 설정 스키마 및 타입
│   ├── instance-manager.ts     # 싱글톤 인스턴스 관리
│   └── server.ts               # 서버 팩토리
│
├── registrars/                 # 도구/프롬프트/리소스 등록
│   ├── tools/
│   │   ├── index.ts            # 도구 레지스트리 집계
│   │   ├── search-tools.ts     # 11개 네이버 검색 도구
│   │   ├── datalab-tools.ts    # 9개 DataLab 트렌드 분석 도구
│   │   └── category-tools.ts   # 1개 카테고리 검색 도구
│   │
│   ├── prompts/
│   │   ├── index.ts            # 프롬프트 레지스트리 집계
│   │   └── prompts.ts          # 3개 내장 프롬프트
│   │
│   └── resources/
│       ├── index.ts            # 리소스 레지스트리 집계
│       └── resources.ts        # 2개 서버 정보 리소스
│
├── bootstrap/                  # CLI 진입점
│   └── main.ts                 # 서버 수명주기 관리
│
├── clients/                    # API 클라이언트 계층
│   └── naver-search.client.ts      # Naver API 클라이언트 (싱글톤)
│
├── handlers/                   # 비즈니스 로직 계층
│   ├── search.handlers.ts      # 검색 도구 핸들러
│   ├── datalab.handlers.ts     # DataLab 도구 핸들러
│   └── category.handlers.ts    # 카테고리 도구 핸들러
│
├── schemas/                    # 검증 스키마
│   ├── search.schemas.ts       # 검색 파라미터 스키마
│   ├── datalab.schemas.ts      # DataLab 파라미터 스키마
│   └── category.schemas.ts     # 카테고리 파라미터 스키마
│
├── types/                      # TypeScript 타입
│   ├── datalab.types.ts        # DataLab 타입
│   ├── search.types.ts         # 검색 타입
│   ├── time.types.ts           # 시간 유틸리티
│   └── global.d.ts             # 전역 선언
│
└── utils/                      # 유틸리티 함수
    └── date.utils.ts           # 날짜/시간 유틸리티
```

## 아키텍처 계층

### 1. 진입 계층 (`index.ts`)

다음 기능을 제공하는 메인 진입점:
- 공개 API 내보내기 (설정 스키마, 서버 팩토리, 정리 함수)
- Smithery 호환성을 위한 기본 내보내기 제공
- 직접 실행될 때 조건부로 CLI 부트스트랩

**책임:**
- 외부 소비자를 위한 API 인터페이스
- CLI 감지 및 부트스트랩 트리거

### 2. 서버 계층 (`server/`)

팩토리와 싱글톤 패턴을 구현하는 핵심 서버 기능.

#### `config.schema.ts`
- Zod를 사용하여 설정 스키마 정의
- `configSchema`와 `NaverSearchConfig` 타입 내보내기
- 런타임 검증 및 TypeScript 타입 안전성 제공

#### `instance-manager.ts`
- 싱글톤 서버 인스턴스 관리
- 설정 변경 감지 처리
- 메모리 관리를 위한 정리 함수 제공

#### `server.ts`
- 서버 팩토리 함수 (`createNaverSearchServer`)
- 도구, 프롬프트, 리소스 등록 조율
- Naver API 클라이언트 초기화

### 3. 등록 계층 (`registrars/`)

MCP 서버 컴포넌트를 위한 모듈화된 등록 시스템.

#### 도구 (`registrars/tools/`)

**search-tools.ts**: 네이버 검색 기능
- `search_webkr` - 한국 웹문서
- `search_news` - 뉴스 기사
- `search_blog` - 블로그 글
- `search_shop` - 쇼핑 상품
- `search_image` - 이미지 검색
- `search_kin` - 지식iN Q&A
- `search_book` - 도서
- `search_encyc` - 백과사전
- `search_academic` - 학술 논문
- `search_local` - 로컬 비즈니스
- `search_cafearticle` - 카페 글

**datalab-tools.ts**: 트렌드 분석 도구
- `datalab_search` - 검색 키워드 트렌드
- `datalab_shopping_category` - 카테고리 트렌드
- `datalab_shopping_by_device` - 기기별 트렌드
- `datalab_shopping_by_gender` - 성별별 트렌드
- `datalab_shopping_by_age` - 연령별 트렌드
- `datalab_shopping_keywords` - 키워드 비교
- `datalab_shopping_keyword_by_device` - 기기별 키워드
- `datalab_shopping_keyword_by_gender` - 성별별 키워드
- `datalab_shopping_keyword_by_age` - 연령별 키워드

**category-tools.ts**: 카테고리 검색
- `find_category` - 퍼지 매칭이 포함된 쇼핑 카테고리 검색기

#### 프롬프트 (`registrars/prompts/`)

**prompts.ts**: 일반 워크플로우를 위한 내장 프롬프트
- `korean_search_guide` - 검색 모범 사례
- `trend_analysis_workflow` - DataLab 분석 가이드
- `market_research` - 시장 조사 프레임워크

#### 리소스 (`registrars/resources/`)

**resources.ts**: 서버 정보
- `server_info` - 서버 기능 및 메타데이터
- `api_endpoints` - 사용 가능한 API 엔드포인트

### 4. 부트스트랩 계층 (`bootstrap/`)

CLI 진입점 및 수명주기 관리.

#### `main.ts`

**함수:**
- `registerShutdownHandlers()` - 우아한 종료 핸들러
- `main()` - 서버 초기화 및 시작
- `runMainIfNeeded()` - 조건부 CLI 실행

**수명주기:**
1. 환경 변수 로드
2. 설정 검증
3. 서버 인스턴스 생성
4. 트랜스포트 초기화
5. 종료 핸들러 등록
6. 연결 및 서버 실행

### 5. 클라이언트 계층 (`clients/`)

Naver API 통신을 위한 HTTP 클라이언트 추상화.

**패턴:** 자동 리소스 정리가 포함된 싱글톤

### 6. 핸들러 계층 (`handlers/`)

도구 실행을 위한 비즈니스 로직.

**패턴:** 도구 이름을 핸들러 함수에 매핑하는 레지스트리 객체

### 7. 스키마 계층 (`schemas/`)

요청 파라미터를 위한 Zod 검증 스키마.

**목적:** TypeScript 타입 추론이 포함된 런타임 검증

### 8. 타입 계층 (`types/`)

TypeScript 인터페이스 및 타입 정의.

**목적:** 컴파일 타임 타입 안전성

### 9. 유틸리티 계층 (`utils/`)

일반 작업을 위한 도우미 함수.

## 데이터 흐름

```
┌─────────────┐
│   클라이언트    │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────────────────────────┐
│                      index.ts                            │
│  • API 내보내기                                           │
│  • CLI 감지                                               │
└──────┬──────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────┐
│                   bootstrap/main.ts                      │
│  • 환경 설정                                              │
│  • 서버 수명주기 관리                                      │
└──────┬──────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────┐
│                  server/server.ts                         │
│  • 서버 팩토리                                             │
│  • 컴포넌트 등록                                            │
└──────┬──────────────────────────────────────────────────┘
       │
       ├──────────────────────────────────────────────────┤
       ▼                                                  ▼
┌──────────────────┐                            ┌──────────────────┐
│  registrars/      │                            │  clients/        │
│  • 도구            │                            │  • HTTP 클라이언트 │
│  • 프롬프트        │                            │  • 싱글톤         │
│  • 리소스          │                            └──────────────────┘
└─────────┬────────┘
          │
          ▼
┌──────────────────┐
│   handlers/      │
│  • 비즈니스       │
│    로직           │
└──────────────────┘
```

## 디자인 패턴

### 1. 싱글톤 패턴
**위치:** `NaverSearchClient`, 서버 인스턴스
**목적:** 리소스 누수 방지, 단일 연결 보장

### 2. 팩토리 패턴
**위치:** `createNaverSearchServer()`
**목적:** 설정이 포함된 중앙 집중식 서버 생성

### 3. 레지스트리 패턴
**위치:** 도구/프롬프트/리소스 등록기
**목적:** 동적 컴포넌트 등록

### 4. 배럴 패턴
**위치:** 각 등록기 디렉토리의 `index.ts`
**목적:** 깔끔한 가져오기 경로, 캡슐화

## 설정

서버는 환경 변수를 통해 구성됩니다:

```bash
NAVER_CLIENT_ID=your_client_id
NAVER_CLIENT_SECRET=your_client_secret
```

선택적 설정:
- `defaultDisplayCount` (1-100, 기본값: 10)
- `language` (ko|en, 기본값: ko)
- `enableTrendAnalysis` (불리언, 기본값: true)

## 메모리 관리

서버는 자동 메모리 정리를 구현합니다:

1. **싱글톤 인스턴스** - 설정당 하나의 서버 인스턴스만 유지
2. **설정 변경 감지** - 설정 변경 시 자동 정리
3. **우아한 종료** - 종료 시 적절한 리소스 정리
4. **캐시 관리** - 재설정 시 카테고리 캐시 정리

## 새로운 기능 추가

### 새로운 검색 도구 추가

1. `handlers/search.handlers.ts`에 핸들러 추가
2. `schemas/search.schemas.ts`에 스키마 추가
3. `registrars/tools/search-tools.ts`에 등록

### 새로운 도구 카테고리 추가

1. `handlers/*.handlers.ts`에 핸들러 생성
2. `schemas/*.schemas.ts`에 스키마 생성
3. `registrars/tools/*.ts`에 등록기 생성
4. `registrars/tools/index.ts`에서 내보내기
5. `server/server.ts`에 등록

### 새로운 프롬프트 추가

1. `registrars/prompts/prompts.ts`에 프롬프트 메타데이터 추가
2. 프롬프트가 자동으로 등록됨

### 새로운 리소스 추가

1. `registrars/resources/resources.ts`에 리소스 추가
2. 리소스가 자동으로 등록됨

## 테스트

```bash
# 빌드
npm run build

# 서버 시작 (NAVER_CLIENT_ID와 NAVER_CLIENT_SECRET 필요)
npm start

# Smithery로 실행
npx @smithery/cli dev
```

## 오류 처리

- 시작 시 설정 오류 감지
- API 오류는 핸들러를 통해 전파
- 트랜스포트 오류는 우아한 종료 트리거
- MCP 프로토콜 준수를 위해 모든 오류를 stderr에 기록

## 성능 고려사항

- **싱글톤 패턴** - 중복 인스턴스 방지
- **지연 로딩** - 필요할 때만 부트스트랩 로드
- **연결 풀링** - HTTP 연결 재사용
- **캐시 관리** - 카테고리 데이터 효율적으로 캐시

## 보안

- 자격 증명은 환경 변수에서만 로드
- 하드코딩된 비밀 없음
- 데이터 누출 없는 적절한 오류 메시지
- Zod 스키마를 통한 입력 검증

## 호환성

- **Smithery** - 기본 내보내기 및 조건부 가져오기를 통한 호환
- **MCP 프로토콜** - Model Context Protocol 완전 준수
- **Node.js** - `.js` 확장자가 포함된 ES 모듈
- **TypeScript** - 전체적인 타입 안전성

## 버전 기록

- **v1.0.47** - 모듈식 아키텍처로 리팩토링 (현재)
- **v1.0.44** - 원래의 단일체 구현

## 기여

새로운 기능 추가 시:

1. 확립된 패턴 따르기 (핸들러 → 스키마 → 등록기)
2. 모든 공개 함수에 JSDoc 주석 추가
3. 구조적 변경을 위해 이 문서 업데이트
4. Smithery 및 stdio 트랜스포트로 테스트
5. 메모리 정리가 올바르게 작동하는지 확인
