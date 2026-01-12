// Generated wrapper for categories.json
//
// Why: Smithery/Cloudflare Workers 번들 환경에서 JSON module import가
// Node 내장 모듈 폴리필(util 등)로 이어질 수 있어, 런타임 JSON 해석을 피합니다.
//
// How: tsc가 이 파일을 JS로 컴파일하면서 데이터가 번들/패키지에 포함됩니다.
// 주의: 데이터 소스는 기존 categories.json이며, 실제 값은 아래 import에서 가져옵니다.

import categoriesData from './categories.json' with { type: 'json' };

export { categoriesData };
export default categoriesData;
