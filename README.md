# 3×3 큐브 수업

## 홈과 교재

- `index.html`: 초급해법·중급해법 선택 홈.
- `3x3_1.basic.html`: 초급해법 11쪽. 상단 ‘홈’으로 돌아갑니다.
- `3x3_2.intermediate.html`: Cross·유도 F2L·2Look OLL·2Look PLL을 클릭해 진입합니다. 2Look OLL은 원본 OCLL 7사례를 고유 이름으로 설명하는 2페이지 교재와 시뮬레이터를 제공합니다. 나머지 항목은 준비 중입니다. 초급과 같은 상단 조작부와 선택 인쇄를 제공하며 한 페이지인 항목에서는 페이지 이동을 비활성화합니다.

초급 교재는 용어 설명·맞추는 순서·회전기호 설명과 해법 8단계로 구성됩니다. 각 사례의 그림에서 시뮬레이터를 열며, 해법 시연 25개와 5페이지에서 버튼으로 여는 회전기호 시연 4개를 제공합니다. 각 단계 상단에는 로드맵과 같은 완료 목표 그림을 표시하고, 대상 조각은 흰 외곽선·검정 테두리로 강조합니다. 4단계 좌우 삽입 그림에는 들어갈 자리로 향하는 곡선 화살표를 표시합니다. 3~8단계 공식은 본문에 회전기호 그림으로 표시합니다. 본문 그림은 3D이고 8단계 사례 그림에는 화살표를 표시하지 않습니다.

## 실행과 검증

- `index.html`을 Chrome/Edge에서 직접 열거나 `npm start` 후 `http://127.0.0.1:4173`에 접속합니다.
- 초급 교재는 `3x3_1.basic.html`로 직접 열 수 있습니다. `3x3_1.basic.html#8`은 8번째 페이지로 진입합니다.
- `npm run build`: 초급·중급 원본으로 각 교재의 `assets/js/*.bundle.js`를 생성합니다.
- `npm test`: 초급 사례와 중급 OCLL의 시작·완료 상태·색상 마스킹을 검증합니다.
- `node scripts/check-3x3_2.intermediate-oll.cjs`: 중급 OCLL의 원본 이미지·공식, 학습 순서·시뮬레이터·2쪽 인쇄·모바일을 검증합니다.
- `node scripts/check-3x3_1.basic-advanced.cjs`: 시뮬레이터·모바일·A4 11쪽 인쇄를 검증합니다.
- `node scripts/check-home.cjs`: 홈·초급 왕복 이동, 중급 항목 진입·목차 복귀·직접 주소·모바일·인쇄를 검증합니다.

실행 시 폰트·스타일·번들을 포함한 폴더를 함께 유지하세요. 브라우저 검증 도구는 Playwright 및 Chrome 실행 경로를 사용하며, Playwright 모듈 경로는 `PLAYWRIGHT_PATH`로 지정할 수 있습니다.

## 교재 조작과 양식

상단에서 페이지 선택·면 기호 표시·단축키·PDF/인쇄·전체 화면을 사용할 수 있습니다. ←/→는 페이지 이동, Space는 본문에서 다음 페이지·시뮬레이터에서 다음 수입니다. F는 전체 화면, G는 조작부 표시 전환, H 또는 ?는 단축키 목록입니다.

시뮬레이터는 처음/이전 수/재생·일시정지/다음 수/마지막 버튼과 드래그 관찰·시점 초기화를 제공합니다. 회전속도는 200~600ms(기본 325ms)이며 닫으면 재생을 종료합니다. 본문의 그림·설명은 인쇄에도 표시하며, 5페이지 트위스트 시뮬레이터 버튼은 인쇄에서 제외합니다. 인쇄 시 홈·조작부·시뮬레이터 버튼은 제외됩니다. A4 세로, 배율 100%, 머리글·바닥글 끄기를 사용하세요.

프로젝트 필수 규칙은 [AGENTS.md](AGENTS.md), 공통 디자인 수치·기능·초급 예외는 [PRESENTATION_GUIDE.md](docs/PRESENTATION_GUIDE.md)에 있습니다. `src/3x3_1.basic/3x3_1.basic.js`는 페이지·재생기, `src/3x3_1.basic/3x3_1.basic-lessons.js`는 1·2단계, `src/3x3_1.basic/3x3_1.basic-advanced.js`는 초급 3~8단계, `src/3x3_1.basic/3x3_1.basic-notes.js`는 설명, `assets/css/3x3_1.basic.css`는 교재 디자인입니다. 공용 엔진은 `vendor/cube/`, 렌더러는 `src/shared/renderer.js`를 사용합니다. 홈은 별도의 `index.html`·`assets/css/index.css`로 구성됩니다.

로컬 Maplestory Light/Bold 원본을 사용합니다. 폰트 폴더도 함께 배포하며 원본을 수정하지 않습니다. 서체 권리는 ㈜넥슨코리아에 있으며 [공식 사용 조건](https://maplestory.nexon.com/Media/Font)을 따릅니다.

## 폴더 안내

| 폴더 | 내용 |
|---|---|
| `src/` | 수정할 JS 원본; 교재별 폴더와 공용 코드 |
| `assets/` | CSS·실행 번들·폰트·큐브 그림 |
| `data/3x3_1.basic/` | 초급 시뮬레이터 원본 JSON |
| `docs/` | 공통 양식과 `references/`의 제공 PDF |
| `scripts/` | 현재 빌드·검증·서버·공용 도구 |
| `vendor/` | 외부 큐브 엔진과 출처 기록 |
| `archive/` | 이전 시안 및 검증 결과 보관 |
| `tmp/` | 임시 파일; 새 검증 결과는 `tmp/validation/` |

이전 14장 시안 설명은 [보관 기록](archive/prototype-14slides/README-history.md)에 있습니다. 보관된 스크립트는 현행 교재 실행용이 아닙니다. 파일을 이동할 때는 HTML·CSS·JS·빌드·검증 경로를 함께 갱신하세요.
