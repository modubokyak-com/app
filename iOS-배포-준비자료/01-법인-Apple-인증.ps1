$ErrorActionPreference = 'Stop'
$projectDir = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\care-app'))
$easEntry = 'C:\Users\SSAFY\AppData\Local\npm-cache\_npx\e25a38a8cc65d08e\node_modules\eas-cli\bin\run'
Set-Location -LiteralPath $projectDir
$appConfig = Get-Content -LiteralPath 'app.json' -Raw -Encoding UTF8 | ConvertFrom-Json
if ($appConfig.expo.ios.bundleIdentifier -ne 'com.ahnpharm.modubokyak' -or $appConfig.expo.ios.appleTeamId -ne '8C8C8SZG55') {
    throw 'Corporate Bundle ID or Apple Team ID mismatch. Stop.'
}
if (-not $env:EXPO_APPLE_ID) { throw 'Set EXPO_APPLE_ID to your authorized corporate Apple login before running this script.' }
Write-Host 'AhnPharm corporate credentials setup' -ForegroundColor Cyan
Write-Host 'Profile: production-ahnpharm'
Write-Host 'Apple ID: provided through EXPO_APPLE_ID'
Write-Host 'ONLY select Apple team 8C8C8SZG55 (AhnPharm Inc.).'
Write-Host 'Bundle ID: com.ahnpharm.modubokyak'
Write-Host 'Choose Build Credentials -> All: Set up all the required credentials.'
Write-Host 'Enter the Apple password and 2FA directly here. Do NOT send them in chat.'
Write-Host 'Do NOT delete/revoke any existing certificate or provisioning profile.' -ForegroundColor Yellow
Write-Host 'This script configures credentials only. It does not build, upload, or submit for review.'
& node $easEntry credentials --platform ios
Write-Host 'When corporate credentials are saved, return to the assistant and say authentication is complete.' -ForegroundColor Green
