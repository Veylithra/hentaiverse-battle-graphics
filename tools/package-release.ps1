param([string]$OutputPath)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $root 'dist'
New-Item -ItemType Directory -Force -Path $dist | Out-Null
$version = '1.6.261'
$zipPath = if ($OutputPath) { [System.IO.Path]::GetFullPath($OutputPath) } else { Join-Path $dist "헨버스 전투 그래픽 $version 배포.zip" }
if (Test-Path -LiteralPath $zipPath) { throw "Release archive already exists: $zipPath" }

$guide = @'
헨버스 전투 그래픽 1.6.261 - 행동 목록과 JPX 중단 안내

1.6.261 변경
- 행동 버튼을 눌렀을 때 스킬·주문·아이템 목록이 전투 화면 뒤에 가리는 문제를 수정했습니다. JPX가 중단 사유를 알리면 주황색과 안내 문구로 표시합니다.

1.6.260 변경
- 전투 로그 갱신과 라운드 전환 시 카드 정리를 개선했습니다. 횡스크롤이나 카드배틀을 열면 뒤쪽 타격 연출과 소리를 멈추고 JPX 버튼을 앞 화면에서 사용할 수 있게 합니다.
- 세 전투 스크립트를 함께 사용한다면 모두 최신 버전으로 업데이트하세요.

1.6.259 변경
- JPX를 한국어·중국어(간체·번체)·일본어 언어팩으로 써도 전투 스타일 줄(전투 스타일·战斗风格·戰鬥風格·戦闘スタイル)을 읽어 캐릭터 직업을 자동으로 고릅니다.
- JPX 컨트롤 위젯(#ctrl-widget)에서 전투 스타일을 줄 단위로 바로 읽습니다.

1.6.258 변경
- 한국어, 영어, 일본어, 중국어 간체·번체 UI를 지원합니다.
- 전투 화면 설정 메뉴에서 언어를 직접 선택하고 저장할 수 있습니다. 기본값은 브라우저 언어이며, 설정은 본서버와 이세계에서 함께 적용됩니다.
- JPX 슬롯의 접근성 설명도 선택한 언어로 표시하며, 지원하지 않는 언어 설정값은 시스템 기본값으로 표시합니다.

1.6.257 변경
- 횡스크롤 전투 화면을 별도 스크립트 '핸버스 횡스크롤'로 분리했습니다. 설정 메뉴의 횡스크롤 모드 버튼이 사라집니다.
- 효과음 파일을 불러오기 전 첫 타격에서 나던 스크립트 오류를 고쳤습니다.

1.6.256 변경
- 매크로 확인(포니) 알림 검사를 가볍게 바꿔 전투 중 화면 계산 부담을 줄였습니다.
- 내장 PNG 그림 22개를 화질 손실 없는 WebP로 바꿔 스크립트 크기를 약 8% 줄였습니다.

기능
- 몬스터 카드에 캐릭터·몬스터 그림과 체력에 따른 연출을 표시합니다.
- 공격·스킬·피격 시 피해 숫자, 타격 이펙트, 효과음을 보여 줍니다.
- 라운드 진행판과 캐릭터 스타일(핸로롱·모브, 선택 설치 JRPG)을 제공합니다.

설치 및 실행
1. ZIP을 풀고 '헨버스 전투 그래픽 - HentaiVerse-Battle-Graphics.user.js' 파일을 엽니다.
2. Tampermonkey 설치 확인에서 설치를 선택합니다. 파일이 열리지 않으면 Tampermonkey 대시보드의 유틸리티에서 파일 가져오기를 사용합니다.
3. HentaiVerse 페이지를 새로고침하고 전투에 들어갑니다.
4. 횡스크롤 화면이 필요하면 '핸버스 횡스크롤' 스크립트를 따로 설치합니다.

언어 설정
1. 전투 화면의 설정 → 언어에서 한국어, English, 日本語, 简体中文, 繁體中文 중 하나를 고릅니다.
2. 선택한 언어는 본서버와 이세계에 공통으로 저장됩니다. 시스템 기본값을 고르면 브라우저 언어를 사용합니다.
3. 변경한 언어는 다음에 직접 페이지를 새로고침하거나 이동할 때 적용됩니다. 언어 선택으로 페이지가 자동 새로고침되지는 않습니다.

지원 범위 및 주의
- HentaiVerse 본서버와 /isekai/ 페이지에서 동일한 설정 메뉴를 제공합니다.
- 브라우저에 Tampermonkey 확장 프로그램이 설치되어 있어야 합니다.
- 게임 행동을 직접 실행하거나 게임 데이터를 수정하지 않습니다.
'@
$guide = ($guide.TrimStart("`r", "`n") -replace '\r\n?|\n', "`r`n") + "`r`n"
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
        @{ Path = 'LICENSE'; Name = 'LICENSE' },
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
