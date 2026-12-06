$ErrorActionPreference = 'Stop'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Can cai Node.js 22.4+ truoc khi chay.' }
node -e "process.exit(typeof WebSocket === 'function' ? 0 : 1)"
if ($LASTEXITCODE) { throw 'Can Node.js co WebSocket mac dinh (22.4+).' }
$root = Join-Path $env:LOCALAPPDATA 'ytm-rs-OBS'
$player = Join-Path $root 'player'
if (-not (Test-Path (Join-Path $player 'ytm-rs.exe'))) {
    $arch = [Runtime.InteropServices.RuntimeInformation]::OSArchitecture.ToString()
    switch ($arch) {
        'X64' { $suffix = ''; $hash = 'a6d9c21730d088fd3283478290e9538866e30a6260209fe4ba3c28621a641107' }
        'Arm64' { $suffix = '-arm64'; $hash = '50c7500327d4b5714a53fbf1188f50f4a1f038f4accb81fde474aa8e6d8de75e' }
        default { throw "Kien truc chua ho tro: $arch" }
    }
    New-Item -ItemType Directory -Force $root | Out-Null
    $stage = New-Item -ItemType Directory -Path (Join-Path $root ([guid]::NewGuid().ToString()))
    $archive = Join-Path $stage.FullName 'portable.zip'
    $url = "https://github.com/grapedjuice/ytm-rs/releases/download/v0.4.0/ytm-rs-portable-0.4.0$suffix.zip"
    try {
        $ProgressPreference = 'SilentlyContinue'
        Invoke-WebRequest -Uri $url -OutFile $archive -UseBasicParsing
        if ((Get-FileHash $archive -Algorithm SHA256).Hash -ne $hash) { throw 'Sai SHA-256 cua ban portable.' }
        $unpacked = Join-Path $stage.FullName 'player'
        Expand-Archive -LiteralPath $archive -DestinationPath $unpacked
        if (Test-Path $player) { throw "Thu muc da ton tai: $player" }
        [IO.Directory]::Move($unpacked, $player)
    } finally {
        Remove-Item -LiteralPath $archive -ErrorAction SilentlyContinue
        if (-not (Get-ChildItem -LiteralPath $stage.FullName -Force)) { $stage.Delete() }
    }
}
foreach ($name in 'bridge.mjs', 'YTM-OBS.cmd') {
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot $name) -Destination $root -Force
}
$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Programs')) 'ytm-rs OBS.lnk'))
$shortcut.TargetPath = Join-Path $root 'YTM-OBS.cmd'
$shortcut.WorkingDirectory = $root
$shortcut.IconLocation = (Join-Path $player 'ytm-rs.exe') + ',0'
$shortcut.Save()
Write-Output "Da cai: $root"
