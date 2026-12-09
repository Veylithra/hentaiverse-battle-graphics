$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $root 'dist'
New-Item -ItemType Directory -Force -Path $dist | Out-Null
$version = '1.6.256'
$zipPath = Join-Path $dist "헨버스 전투 그래픽 $version 배포.zip"
if (Test-Path -LiteralPath $zipPath) { throw "Release archive already exists: $zipPath" }

$guide = @'
헨버스 전투 그래픽 1.6.256 - 성능 최적화

1.6.256 변경
- 횡스크롤 화면에 같은 전투 상태를 0.5초마다 다시 보내지 않고, 바뀐 경우에만 보냅니다.
- 매크로 확인(포니) 알림 검사를 가볍게 바꿔 전투 중 화면 계산 부담을 줄였습니다.
- 내장 PNG 그림 22개를 화질 손실 없는 WebP로 바꿔 스크립트 크기를 약 8% 줄였습니다.

기능
- 본서버와 이세계의 실시간 전투 상태를 횡스크롤 화면에 표시합니다.
- 원본 핸버스 전투 카드와 로그에서 몬스터 이름·체력·슬롯·분류·라운드와 행동을 읽습니다.
- 횡스크롤 모드에서는 원래 핸버스 JPX 조작부를 화면 최상단에 두고 횡스크롤 전투만 표시합니다.
- 플레이어 캐릭터는 오른쪽을 바라보며, 캐릭터 그림은 표시용으로만 사용합니다.
- 우리 턴(Ready)에는 몬스터 접근을 멈추고, 턴이 끝나면 다시 천천히 다가옵니다.
- 횡스크롤 전장에는 실제 전투 카드의 몬스터 아트를 캐릭터 높이에 맞춰 표시합니다.
- 몬스터는 오른쪽에서 왼쪽을 향해 다가오며, 멀리서는 어둡고 가까워질수록 원래 색으로 밝아집니다.
- 실제 체력이 50% 이하이면 노란색, 30% 이하이면 빨간색 오버레이를 적용합니다.

설치 및 실행
1. ZIP을 풀고 '헨버스 전투 그래픽 - HentaiVerse-Battle-Graphics.user.js' 파일을 엽니다.
2. Tampermonkey 설치 확인에서 설치를 선택합니다. 파일이 열리지 않으면 Tampermonkey 대시보드의 유틸리티에서 파일 가져오기를 사용합니다.
3. HentaiVerse 페이지를 새로고침하고 전투에 들어갑니다.
4. 설정에서 '횡스크롤 모드 켜기'를 선택합니다. 선택은 본서버와 이세계에 저장되며 다음 전투에서도 자동으로 열립니다.
5. 화면 오른쪽 위 × 버튼 또는 Esc 키는 현재 화면만 닫습니다. 모드를 끝내려면 다시 설정에서 '횡스크롤 모드 끄기'를 선택합니다.

핵심 조작
- 공격, 스킬, 아이템: 핸버스에서 실제 행동이 발생하면 타격과 피해 숫자를 표시합니다.
- 전투 정보: 현재 연결된 전투 상태를 확인합니다.

지원 범위 및 주의
- HentaiVerse 본서버와 /isekai/ 페이지에서 동일한 설정 메뉴를 제공합니다.
- 기존 Tampermonkey userscript가 설치되어 있어야 합니다.
- 횡스크롤 화면은 관전용 시각화이며 게임 행동을 직접 실행하거나 게임 데이터를 수정하지 않습니다.
- 새 상시 감시나 타이머를 추가하지 않았고, 기존 전투 갱신 시점에만 상태를 전달합니다.
'@
$guide = $guide.TrimStart("`r", "`n").Replace("`n", "`r`n")
$guidePath = Join-Path $dist '기능 및 사용법.txt'
[System.IO.File]::WriteAllText($guidePath, $guide, [System.Text.UTF8Encoding]::new($true))

Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [System.IO.Compression.ZipFile]::Open($zipPath, [System.IO.Compression.ZipArchiveMode]::Create)
try {
    $iconPath = 'C:\Users\ansgy\OneDrive\Desktop\핸버스 관련\이미지\hentaiverse.png'
    if (Test-Path -LiteralPath $iconPath) {
        $nonce = Get-Random -Minimum 10000000 -Maximum 99999999
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $iconPath, "0.$nonce.png", [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $guidePath, '기능 및 사용법.txt', [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
    $files = @(
        @{ Path = 'HentaiVerse-Battle-Graphics.user.js'; Name = '헨버스 전투 그래픽 - HentaiVerse-Battle-Graphics.user.js' },
        @{ Path = 'README.md'; Name = 'README.md' },
        @{ Path = 'side-scroll-test/prototype/index.html'; Name = 'side-scroll-test/prototype/index.html' },
        @{ Path = 'side-scroll-test/prototype/style.css'; Name = 'side-scroll-test/prototype/style.css' },
        @{ Path = 'side-scroll-test/prototype/app.js'; Name = 'side-scroll-test/prototype/app.js' },
        @{ Path = 'side-scroll-test/assets/placeholders/monster-portrait-pixel-tall.svg'; Name = 'side-scroll-test/assets/placeholders/monster-portrait-pixel-tall.svg' },
        @{ Path = 'side-scroll-test/assets/placeholders/monster-shadow-walk-2f.svg'; Name = 'side-scroll-test/assets/placeholders/monster-shadow-walk-2f.svg' },
        @{ Path = 'tools/build-side-scroll-test.mjs'; Name = 'tools/build-side-scroll-test.mjs' },
        @{ Path = 'tools/package-release.ps1'; Name = 'tools/package-release.ps1' }
    )
    foreach ($file in $files) {
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, (Join-Path $root $file.Path), $file.Name, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
} finally {
    $archive.Dispose()
}

$check = [System.IO.Compression.ZipFile]::OpenRead($zipPath)
try {
    $names = @($check.Entries | ForEach-Object FullName)
    if ($names[0] -notmatch '^0\.\d{8}\.png$') { throw 'Preview image is not the first ZIP entry.' }
    if ($names[1] -ne '기능 및 사용법.txt') { throw 'Korean guide is not at the top of the ZIP.' }
    $bytes = [System.IO.File]::ReadAllBytes($guidePath)
    $hasBom = $bytes.Length -ge 3 -and $bytes[0] -eq 239 -and $bytes[1] -eq 187 -and $bytes[2] -eq 191
    $hasCrLf = $guide.Contains("`r`n") -and -not [regex]::IsMatch($guide, '(?<!\r)\n')
    if (-not $hasBom -or -not $hasCrLf) { throw 'Guide encoding must be UTF-8 BOM with CRLF.' }
    [pscustomobject]@{ Zip = $zipPath; Bytes = (Get-Item $zipPath).Length; FirstEntry = $names[0]; GuideEncoding = 'UTF-8 BOM / CRLF'; Entries = $names.Count } | Format-List
} finally {
    $check.Dispose()
}
