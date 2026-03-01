$env:NEXT_TELEMETRY_DISABLED = "1"
$env:ANTHROPIC_API_KEY = "dummy"
Write-Host "Starting build"
npm run build 2>&1 | Out-File -FilePath build.log -Encoding utf8
Write-Host "Build finished"
