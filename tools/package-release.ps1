$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $root 'dist'
New-Item -ItemType Directory -Force -Path $dist | Out-Null
$version = '1.6.251'
$zipPath = Join-Path $dist "헨버스 전투 그래픽 $version 배포.zip"
if (Test-Path -LiteralPath $zipPath) { throw "Release archive already exists: $zipPath" }

$guide = @'
헨버스 전투 그래픽 1.6.251 - 횡스크롤 테스트

기능
- HentaiVerse 전투 그래픽 userscript와 횡스크롤 전투 UI 시제품을 포함합니다.
- 본서버와 이세계 전투 화면의 설정 메뉴에서 '횡스크롤 (테스트)'를 눌러 시제품을 엽니다.
- 시제품에서 공격, 스킬, 아이템, 전투 정보, 결과창 미리보기를 조작할 수 있습니다.
- 테스트 화면은 실제 전투 상태나 게임 행동을 변경하지 않습니다. 몬스터 그림은 임시 에셋입니다.

설치 및 실행
1. ZIP을 풀고 '헨버스 전투 그래픽 - HentaiVerse-Battle-Graphics.user.js' 파일을 엽니다.
2. Tampermonkey 설치 확인에서 설치를 선택합니다. 파일이 열리지 않으면 Tampermonkey 대시보드의 유틸리티에서 파일 가져오기를 사용합니다.
3. HentaiVerse 페이지를 새로고침하고 전투에 들어갑니다.
4. 전투 상단의 설정을 누른 뒤 '횡스크롤 (테스트)'를 선택합니다.
5. 화면 오른쪽 위 × 버튼 또는 Esc 키로 테스트 화면을 닫습니다.

핵심 조작
- 공격, 스킬, 아이템: 예시 타격/피해 숫자/넉백을 재생합니다.
- 전투 정보: 하단 상세 패널을 열고 닫습니다.
- 결과창 미리보기: 전투 결과 오버레이를 표시합니다.

지원 범위 및 주의
- HentaiVerse 본서버와 /isekai/ 페이지에서 동일한 설정 메뉴를 제공합니다.
- 기존 Tampermonkey userscript가 설치되어 있어야 합니다. 게임 자체의 횡스크롤 전투 연동은 아직 구현하지 않은 UI 테스트입니다.
- 테스트는 격리된 iframe 안에서 실행하며 페이지 실시간 감시나 게임 데이터 변경 코드를 추가하지 않았습니다.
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
