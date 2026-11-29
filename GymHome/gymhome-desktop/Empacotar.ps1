param([string]$OutputDirectory = (Join-Path $PSScriptRoot '..\dist-gymhome'))

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$app = Join-Path $root 'gymhome-app'
$utf8 = [Text.UTF8Encoding]::new($false)
$out = (New-Item -ItemType Directory -Force -Path $OutputDirectory).FullName
$html = [IO.File]::ReadAllText((Join-Path $app 'index.html'))
$css = [IO.File]::ReadAllText((Join-Path $app 'theme.css'))
$logic = [IO.File]::ReadAllText((Join-Path $app 'profile.js')) + ';' + [Environment]::NewLine +
  [IO.File]::ReadAllText((Join-Path $app 'app.js'))
$encodedIcon = [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $app 'icon-192.png')))
$html = $html.Replace('  <link rel="manifest" href="./manifest.webmanifest">', '')
$html = $html.Replace('  <link rel="apple-touch-icon" href="./icon-192.png">', '')
$html = $html.Replace('./icon-192.png', ('data:image/png;base64,' + $encodedIcon))
$html = $html.Replace('<link rel="stylesheet" href="./theme.css">', ('<style>' + $css + '</style>'))
$html = $html.Replace('  <script src="./profile.js" defer></script>', '')
$html = $html.Replace('  <script src="./app.js" defer></script>', '')
$html = $html.Replace('</body>', ('<script>' + $logic + '</script>' + [Environment]::NewLine + '</body>'))
$htmlPath = Join-Path $out 'GymHome.html'
[IO.File]::WriteAllText($htmlPath, $html, $utf8)

$exePath = Join-Path $out 'GymHome-Windows.exe'
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework\v4.0.30319\csc.exe'
$arguments = @(
  '/nologo', '/target:winexe', '/optimize+', '/codepage:65001', '/reference:System.Windows.Forms.dll',
  "/out:$exePath", "/resource:$htmlPath,GymHome.html", (Join-Path $PSScriptRoot 'Launcher.cs')
)
& $compiler @arguments
if ($LASTEXITCODE -ne 0) { throw 'Falha ao compilar o aplicativo para Windows.' }

$zip = Join-Path $out 'GymHome.zip'
Compress-Archive -LiteralPath $app, (Join-Path $root 'LEIA-ME.md'), $htmlPath, $exePath, $PSScriptRoot -DestinationPath $zip -Force
Get-Item -LiteralPath $exePath, $zip | Select-Object FullName, Length
