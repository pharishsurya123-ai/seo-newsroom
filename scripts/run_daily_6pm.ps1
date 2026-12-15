$ErrorActionPreference = "Continue"
$ProjectDir = "C:\Users\ADMIN\.gemini\antigravity\scratch\seo-newsroom"
$LogFile = Join-Path $ProjectDir "scripts\daily_6pm.log"

Set-Location $ProjectDir

Add-Content -Path $LogFile -Value "=== Daily 6PM (5-Blog Live Google Trends) Started: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') ==="

npx.cmd tsx scripts/publish_daily_5.ts *>> $LogFile
if ($LASTEXITCODE -eq 0) {
    Add-Content -Path $LogFile -Value "Publish succeeded, building..."
    npm.cmd run build *>> $LogFile
    if ($LASTEXITCODE -eq 0) {
        Add-Content -Path $LogFile -Value "Build succeeded, deploying to Vercel..."
        npx.cmd vercel --prod --yes *>> $LogFile
        Add-Content -Path $LogFile -Value "Deploy exit code: $LASTEXITCODE"
    } else {
        Add-Content -Path $LogFile -Value "Build failed with exit code: $LASTEXITCODE"
    }
} else {
    Add-Content -Path $LogFile -Value "Publish script failed with exit code: $LASTEXITCODE"
}

Add-Content -Path $LogFile -Value "=== Finished: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') ==="
