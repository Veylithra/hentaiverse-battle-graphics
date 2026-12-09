# HentaiVerse 그래픽 팩 이름 규칙

새 스타일을 다른 ChatGPT에 맡길 때는 [복사해 쓸 제작 요청문](새_캐릭터_스타일_추가_요청문.md)을 사용하세요.

## 캐릭터 팩 미리보기

각 스타일 안내를 열면 해당 팩의 10직업 1프레임 미리보기와 설치 정보를 볼 수 있습니다.

- [핸로롱 · 기본 3프레임](캐릭터_핸로롱/README.md)
- [모브 · 기본 6프레임](캐릭터_모브/README.md)
- [JRPG · 선택 6프레임](캐릭터_JRPG/README.md)

모든 선택 팩은 `window.__HVBG_ASSET_PACKS__`에 이름 키로 등록합니다. 이름의 첫 `_` 앞은 종류, 뒤는 팩 이름입니다. 대소문자와 한글 접미사는 그대로 표시됩니다.

| 등록 키 | 분류 | 데이터 필드 | 적용 방식 |
|---|---|---|---|
| `캐릭터_JRPG` | 캐릭터 | `frames` | 캐릭터 목록에 `JRPG`로 추가 |
| `일반_핸로롱` | 일반 몬스터 | `portraits` | 선택한 몬스터 팩의 일반 초상화로 적용 |
| `네임드_핸로롱` | 네임드 몬스터 | `portraits` | 같은 접미사의 일반 팩과 한 세트로 선택 |
| `맵_기본` | 맵 | `maps` | `dungeon`, `forest`, `colosseum` 키로 배경 등록 |
| `이펙트_기본` | 이펙트 | `effects` | 이펙트 팩 레지스트리에 저장 |
| `효과음_기본` | 효과음 | `sounds` | 효과음 팩 레지스트리에 저장 |

## 캐릭터 형식

`frames`는 현재 직업 키 10개를 모두 포함합니다. 새 공개 팩의 표준은 직업마다 6장입니다. 1–2는 대기, 3은 타격·스킬, 4는 피격, 5–6은 상처입니다. 핸로롱은 1–2 대기, 3 공격·스킬의 3장 구성입니다. 기존 3·4프레임 팩도 호환됩니다. 한 팩 안의 10개 직업은 모두 같은 프레임 수여야 합니다. 4번 피격 프레임이 없으면 2번 프레임을 대신 보여주며, 대체 프레임도 없으면 피격 동작을 건너뜁니다. 각 프레임은 이미지 URL 또는 `data:image/...` 문자열입니다.

직업 키는 `saint`, `dark-witch`, `fire-mage`, `lightning-mage`, `ice-mage`, `wind-mage`, `shield-knight`, `katana-warrior`, `dagger-rogue`, `mace-warrior`입니다.

## 몬스터 형식

`일반_<팩명>`과 `네임드_<팩명>`은 같은 접미사를 쓰면 한 몬스터 스타일로 묶입니다. `portraits`는 게임 몬스터 식별 키를 이미지 문자열에 연결합니다. 기존 일반 키는 몬스터 종족명이고, 네임드 키는 `rare-...` 또는 `elite-...`입니다. 같은 키의 새 이미지가 해당 팩을 선택했을 때 기존 그림을 덮어씁니다.

## 맵·이펙트·효과음 형식

- `maps`: 게임 장면 키(`dungeon`, `forest`, `colosseum`)를 이미지 문자열에 연결합니다.
- `effects`: 효과 식별 키를 이미지 문자열 또는 효과 자료에 연결합니다.
- `sounds`: 효과음 식별 키를 오디오 URL 또는 오디오 자료에 연결합니다.

모든 유형은 이름 규칙으로 같은 레지스트리에 보관되며 `window.HVBGAssetSchema.getPacks('map'|'effect'|'sound')`로 조회할 수 있습니다. 현재 전투 효과는 기본 CSS 연출, 기본 효과음은 WebAudio 합성으로 재생됩니다. 이펙트·효과음 교체 자료는 분류·등록까지 지원하고, 실제 재생기 연결은 기존 모바일 오디오 동작을 건드리지 않도록 별도 후속 단계로 둡니다.

## 사용자 스크립트 등록 예시

```js
const packs = window.__HVBG_ASSET_PACKS__ || (window.__HVBG_ASSET_PACKS__ = Object.create(null));
packs['캐릭터_JRPG'] = { frames, large: true, hitAnimation: true };
window.dispatchEvent(new Event('hvbg-asset-packs-changed'));
```

해당 팩을 Tampermonkey에 추가하면 기본 스크립트가 등록 이벤트를 읽어 목록과 적용 데이터를 갱신합니다. 제거하면 새로고침 뒤 해당 선택지가 사라집니다.
