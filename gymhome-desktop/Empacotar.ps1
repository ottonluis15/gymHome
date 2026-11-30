param(
  [string]$OutputDirectory = (Join-Path $PSScriptRoot '..\dist-gymhome'),
  [switch]$HtmlOnly
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$app = Join-Path $root 'gymhome-app'
$html = [IO.File]::ReadAllText((Join-Path $app 'index.html'))
$css = [IO.File]::ReadAllText((Join-Path $app 'theme.css'))
$icon = [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $app 'icon-192.png')))
$html = $html.Replace('  <link rel="manifest" href="./manifest.webmanifest">', '')
$html = $html.Replace('  <link rel="apple-touch-icon" href="./icon-192.png">', '')
$html = $html.Replace('./icon-192.png', ('data:image/png;base64,' + $icon))
$html = $html.Replace('<link rel="stylesheet" href="./theme.css">', ('<style>' + $css + '</style>'))

# Preserve the dependency order declared in index.html, using only sibling JS files.
$pattern = '<script src="\./([A-Za-z0-9_-]+\.js)" defer></script>'
$tags = [regex]::Matches($html, $pattern)
if ($tags.Count -eq 0) { throw 'Scripts da PWA ausentes.' }
$scripts = foreach ($tag in $tags) {
  [IO.File]::ReadAllText((Join-Path $app $tag.Groups[1].Value))
  $html = $html.Replace($tag.Value, '')
}
$logic = $scripts -join (';' + [Environment]::NewLine)
$html = $html.Replace('</body>', ('<script>' + $logic + '</script>' + [Environment]::NewLine + '</body>'))
if ($html -match '<(?:script|link)\b[^>]+(?:src|href)="\./') { throw 'Restou uma dependencia local sem incorporar.' }
$htmlPath = Join-Path $root 'GymHome.html'
[IO.File]::WriteAllText($htmlPath, $html, [Text.UTF8Encoding]::new($false))
if ($HtmlOnly) { Get-Item -LiteralPath $htmlPath; return }

$out = (New-Item -ItemType Directory -Force -Path $OutputDirectory).FullName
$exePath = Join-Path $out 'GymHome-Windows.exe'
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework\v4.0.30319\csc.exe'
$arguments = @(
  '/nologo', '/target:winexe', '/optimize+', '/codepage:65001', '/reference:System.Windows.Forms.dll',
  "/out:$exePath", "/resource:$htmlPath,GymHome.html", (Join-Path $PSScriptRoot 'Launcher.cs')
)
& $compiler @arguments
if ($LASTEXITCODE -ne 0) { throw 'Falha ao compilar o aplicativo para Windows.' }
$zip = Join-Path $out 'GymHome-2.0.0-Windows.zip'
$files = @($app, $PSScriptRoot, (Join-Path $root 'tests'), (Join-Path $root 'README.md'),
  (Join-Path $root 'CHANGELOG.md'), $htmlPath, $exePath)
Compress-Archive -LiteralPath $files -DestinationPath $zip -Force
Get-Item -LiteralPath $exePath, $zip | Select-Object FullName, Length
