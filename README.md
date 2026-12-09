# 헨버스 전투 그래픽

Tampermonkey 사용자 스크립트로 HentaiVerse 전투 화면에 캐릭터·몬스터 그래픽과 전투 연출을 표시합니다.

## 횡스크롤 전투 테스트

전투 중 상단 `설정` 메뉴의 `횡스크롤 (테스트)`를 누르면 별도 프레임에서 횡스크롤 레이아웃 시제품이 열립니다. 전장 크기를 바꾸지 않는 하단 HUD, 접이식 정보창, 공격 연출과 결과창을 조작해볼 수 있습니다. 테스트 화면은 HentaiVerse 전투 데이터나 행동을 변경하지 않으며, 버튼을 눌렀을 때만 열립니다. 본서버와 이세계 모두 같은 메뉴에서 사용할 수 있습니다.

시제품 원본과 재생성 도구는 [`side-scroll-test`](side-scroll-test/)와 [`tools/build-side-scroll-test.mjs`](tools/build-side-scroll-test.mjs)에 있습니다. 원본 화면을 수정한 뒤 `node tools/build-side-scroll-test.mjs`를 실행하면 사용자 스크립트 안의 테스트 화면이 갱신됩니다.

## 캐릭터 팩

스타일을 눌러 각 팩의 안내문과 10직업 미리보기를 확인하세요.

| 미리보기 | 스타일 | 구성 | 안내 |
|---|---|---|---|
| <a href="optional-packs/캐릭터_핸로롱/README.md"><img src="optional-packs/previews/캐릭터_핸로롱_10직업_1프레임.png" width="180" alt="핸로롱 10직업 미리보기"></a> | [핸로롱](optional-packs/캐릭터_핸로롱/README.md) | 기본 포함 · 3프레임 | [팩 안내](optional-packs/캐릭터_핸로롱/README.md) |
| <a href="optional-packs/캐릭터_모브/README.md"><img src="optional-packs/previews/캐릭터_모브_10직업_1프레임.png" width="180" alt="모브 10직업 미리보기"></a> | [모브](optional-packs/캐릭터_모브/README.md) | 기본 포함 · 6프레임 | [팩 안내](optional-packs/캐릭터_모브/README.md) |
| <a href="optional-packs/캐릭터_JRPG/README.md"><img src="optional-packs/previews/캐릭터_JRPG_10직업_1프레임.png" width="180" alt="JRPG 10직업 미리보기"></a> | [JRPG](optional-packs/캐릭터_JRPG/README.md) | 선택 설치 · 6프레임 | [팩 안내](optional-packs/캐릭터_JRPG/README.md) |

## 설치

- [기본 전투 그래픽 스크립트 설치](https://raw.githubusercontent.com/Veylithra/hentaiverse-battle-graphics/main/HentaiVerse-Battle-Graphics.user.js)
- JRPG 스타일을 쓰려면 기본 스크립트와 [JRPG 선택 팩](https://raw.githubusercontent.com/Veylithra/hentaiverse-battle-graphics/main/optional-packs/%EC%BA%90%EB%A6%AD%ED%84%B0_JRPG/%EC%BA%90%EB%A6%AD%ED%84%B0_JRPG.user.js)을 모두 설치하세요.

프레임 순서와 이미지 팩 구성 규칙은 [`optional-packs` 안내](optional-packs/README.md)에서 확인할 수 있습니다.
