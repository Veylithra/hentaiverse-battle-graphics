# 헨버스 전투 그래픽

Tampermonkey 사용자 스크립트로 HentaiVerse 전투 화면에 캐릭터·몬스터 그래픽과 전투 연출을 표시합니다.

## 횡스크롤 전투 (실시간 연결)

전투 중 `설정` 메뉴에서 `횡스크롤 모드 켜기`를 누르면 횡스크롤 전용 화면이 열립니다. 맨 위에는 원래 핸버스 JPX 조작부가 그대로 표시되고, 그 아래는 횡스크롤 전투 화면만 차지합니다. 선택 상태는 저장되어 새로고침과 다음 전투에도 유지되며, 본서버와 이세계에서 공유됩니다. 몬스터 이름·체력·슬롯·분류와 현재 라운드는 핸버스 원본 전투 카드와 전투 로그에서 직접 읽습니다. 공격·스킬·아이템 사용 시 실제 전투 로그의 행동과 피해량을 반영하고, `Ready` 상태에서는 몬스터 접근을 멈춥니다. 플레이어는 오른쪽을 향하며 캐릭터 이미지는 표시용으로만 씁니다. 화면 닫기(X/Esc)는 현재 화면만 닫습니다. 모드를 완전히 끄려면 `설정`에서 `횡스크롤 모드 끄기`를 누릅니다.

기존 페이지에서 이미 수행하는 전투 갱신과 로그 감지에만 연결하며 새 상시 감시나 별도 타이머는 만들지 않았습니다. 횡스크롤 화면은 관전 시각화이며 핸버스의 전투 버튼을 대신 누르거나 게임 데이터를 변경하지 않습니다. 플레이어 캐릭터는 기존 선택 아트를 오른쪽으로 향하게 표시하고, 몬스터는 실제 전투 카드에 적용된 아트를 왼쪽을 향하게 키워 표시합니다. 몬스터는 접근할 때 어두운 단색에서 원래 색으로 밝아지며, 체력 50% 이하에서는 노란색, 30% 이하에서는 빨간색으로 표시합니다. 원본 몬스터 아트를 읽지 못한 경우에만 임시 걷기 실루엣을 대체 표시합니다.

화면 원본과 재생성 도구는 [`side-scroll-test`](side-scroll-test/)와 [`tools/build-side-scroll-test.mjs`](tools/build-side-scroll-test.mjs)에 있습니다. 원본 화면을 수정한 뒤 `node tools/build-side-scroll-test.mjs`를 실행하면 사용자 스크립트의 내장 화면이 갱신됩니다.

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
