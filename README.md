# 헨버스 전투 그래픽

Tampermonkey 사용자 스크립트로 HentaiVerse 전투 화면에 캐릭터·몬스터 그래픽과 전투 연출을 표시합니다.

## 언어

한국어, English, 日本語, 简体中文, 繁體中文을 지원합니다. 처음에는 브라우저 언어를 자동으로 사용하며, 전투 화면의 **설정 → 언어**에서 직접 선택할 수 있습니다. 선택한 언어는 본서버와 이세계에 공통 적용됩니다. **시스템 기본값**을 고르면 브라우저 언어로 돌아갑니다. 언어 변경은 다음 페이지 새로고침부터 적용됩니다.

**1.6.261** · 행동 버튼을 눌렀을 때 스킬·주문·아이템 목록이 전투 화면 뒤에 가리는 문제를 수정했습니다. JPX가 중단 사유를 알리면 주황색과 안내 문구로 표시합니다.

**1.6.260** · 전투 로그 갱신과 라운드 전환 시 카드 정리를 개선했습니다. 횡스크롤이나 카드배틀을 열면 뒤쪽 타격 연출과 소리를 멈추고 JPX 버튼을 앞 화면에서 사용할 수 있게 합니다.

JPX를 한국어·중국어·일본어 언어팩으로 써도 전투 스타일을 읽어 캐릭터 직업을 자동으로 고릅니다(1.6.259).

언어를 선택해도 자동으로 새로고침하지 않습니다. 전투를 마친 뒤 직접 새로고침하거나 페이지를 이동하면 선택한 언어가 적용됩니다.

## 횡스크롤 전투

횡스크롤 전투 화면은 1.6.257부터 별도 프로젝트 [핸버스 횡스크롤](https://github.com/Veylithra/hentaiverse-side-scroll)로 분리했습니다. 두 스크립트는 따로 설치해서 함께 쓸 수 있습니다.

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
