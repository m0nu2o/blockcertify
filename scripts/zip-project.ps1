# PowerShell script to package BlockCertify into a clean, secret-free zip archive

$sourceDir = $PSScriptRoot | Split-Path -Parent
$outerDir = $sourceDir | Split-Path -Parent
$zipName = "BlockCertify-Clean.zip"
$outputPath = Join-Path $outerDir $zipName
$stageDir = Join-Path $env:TEMP ("BlockCertify_Stage_" + [guid]::NewGuid().ToString("N"))
$stageRoot = Join-Path $stageDir "BlockCertify"

Write-Host "Creating clean zip package: $outputPath" -ForegroundColor Cyan

New-Item -ItemType Directory -Path $stageRoot -Force | Out-Null

$excludedDirRegex = '\\(node_modules|\.next|\.open-next|dist|\.git|\.cache|\.wrangler|\.vercel|coverage|artifacts|cache|typechain-types|uploads)\\'

$items = Get-ChildItem -Path $sourceDir -Recurse -File -Force | Where-Object {
    $full = $_.FullName
    $name = $_.Name
    if ($full -match $excludedDirRegex) { return $false }
    if ($_.Extension -in @('.zip', '.tsbuildinfo', '.log', '.err', '.out', '.cfg')) { return $false }
    if ($name -eq 'mongodb-dump.json') { return $false }
    # Exclude real environment secrets while keeping .env.example templates
    if ($name -match '^\.env' -and $name -ne '.env.example') { return $false }
    return $true
}

foreach ($item in $items) {
    $relPath = $item.FullName.Substring($sourceDir.Length + 1)
    $destFile = Join-Path $stageRoot $relPath
    $destDir = [System.IO.Path]::GetDirectoryName($destFile)
    if (-not (Test-Path $destDir)) {
        New-Item -ItemType Directory -Path $destDir -Force | Out-Null
    }
    Copy-Item -LiteralPath $item.FullName -Destination $destFile -Force
}

if (Test-Path $outputPath) {
    Remove-Item -LiteralPath $outputPath -Force
}

Compress-Archive -Path $stageRoot -DestinationPath $outputPath -CompressionLevel Optimal -Force
Remove-Item -Path $stageDir -Recurse -Force -ErrorAction SilentlyContinue

$sizeMB = [math]::Round((Get-Item $outputPath).Length / 1MB, 2)
Write-Host "Clean zip created: $outputPath ($sizeMB MB, $($items.Count) files)" -ForegroundColor Green
