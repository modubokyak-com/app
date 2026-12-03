$ErrorActionPreference = 'Stop'
$projectDir = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\care-app'))
Set-Location -LiteralPath $projectDir
$appConfig = Get-Content -LiteralPath 'app.json' -Raw -Encoding UTF8 | ConvertFrom-Json
if ($appConfig.expo.ios.appleTeamId -ne '8C8C8SZG55' -or $appConfig.expo.owner -ne 'hey9991s-team') {
    throw 'Corporate team/project mismatch. Stop.'
}
if (-not $env:EXPO_APPLE_ID) { throw 'Set EXPO_APPLE_ID to your authorized corporate Apple login before running this script.' }
Write-Host 'App Store Connect upload credential setup' -ForegroundColor Cyan
Write-Host 'Profile: production-ahnpharm'
Write-Host 'Apple ID: provided through EXPO_APPLE_ID'
Write-Host 'Apple Team: 8C8C8SZG55 / Provider: AhnPharm Inc. (129642585)'
Write-Host 'Choose App Store Connect: Manage your API Key.' -ForegroundColor Yellow
Write-Host 'Then set up this project to use an API Key for EAS Submit.'
Write-Host 'Use a corporate key or generate one for the corporate team. Do NOT choose the personal team.'
Write-Host 'Do NOT delete/revoke existing keys, certificates, or profiles.'
Write-Host 'Enter password and 2FA directly in this window. Never send them in chat.'
Write-Host 'This script only prepares an upload key. It does not submit for review or publish.'
& node 'C:\Users\SSAFY\AppData\Local\npm-cache\_npx\e25a38a8cc65d08e\node_modules\eas-cli\bin\run' credentials --platform ios
Write-Host 'After saving the corporate API key, tell the assistant setup is complete.' -ForegroundColor Green
