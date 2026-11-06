# 재사용 코드와 변경 내역

원본 프로젝트: `C:\dev\FTO Image generator`  
확인일: 2026-10-27  
확인한 Git HEAD: `91b169b7035723d166a47a8f5a755261fe5cc660`

원본 프로젝트에 쓰기 작업을 하지 않았습니다. 필요한 파일을 이 작업 폴더에 복사하거나 함수를 추출했습니다. 아래 해시는 실제 읽은 파일 기준이며 Git HEAD와 동일한 파일이라는 뜻은 아닙니다.

| 이 폴더의 파일 | 원본 | 변경 |
|---|---|---|
| `cube-engine.js` | `src/cube-engine.js` | 바이트 그대로 복사. 회전 파싱, 스티커 순열, 조각 식별값을 재사용. |
| `cube-simulator-model.js` | `src/cube-simulator-model.js` | 바이트 그대로 복사. 26조각 도형, 회전축과 회전각을 재사용. |
| `cube-svg.js` | `src/cube-3x3.js`의 `svgElement`부터 `renderSvg`까지 | DOM/색칠 의존성 제거, 크기·뒷면·라벨을 옵션으로 전달, 글꼴 Pretendard, 함수 export 추가. 3D/LL 투영과 스티커 좌표·둥근 모서리는 원본 방식 유지. |

`../../renderer.js`는 `src/simulator-3x3.js`의 조각 투영·깊이 정렬·회전 보간 방식을 참고한 강의용 SVG 어댑터입니다. 캔버스와 원본 생성기 DOM에 묶인 조작부를 복사하는 대신, 모델 함수에 강의 상태와 현재 회전 비율을 전달합니다. 케이스 선택, 묶음 표시, 일시정지 프레임 보존 등 강의 조작은 이 프로젝트 코드입니다.

원본에서 읽은 파일의 SHA-256:

```text
src/cube-engine.js
8D70270CFCFAF74B0E48DDE220180BCF49FF4DF40106FF9582F7ACC50024C335

src/cube-simulator-model.js
7DAD865EEEAF94D7AC3A227BD401F65658C9027A9408C275FCC189BE6F40DCC5

src/cube-3x3.js
5F52FBDEDDF6D8D2DBD0305BEE5A62039FD96CECD91B56E83E8956294CDE8E9C

src/simulator-3x3.js
ECA8D4E58090780F6304DAE821820EB96FD87B8922AF58787370940FE4B646EA
```

정적 이미지 예시는 프로젝트 루트의 `assets/cubes/`에 저장합니다.

## 이미지와 글꼴

정적 SVG는 원본 생성기와 같은 엔진·재사용 렌더러의 상태에서 내보냅니다. 스티커를 수동으로 칠한 상태는 사용하지 않습니다. 원본 SVG 미리보기의 색과 회전 엔진 결과를 브라우저 검증에서 대조했습니다.

Pretendard v1.3.9 공식 배포 파일을 그대로 사용하며, `assets/fonts/OFL.txt`에 SIL Open Font License 1.1을 동봉했습니다.
