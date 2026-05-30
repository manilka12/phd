# clean-cache.ps1
# This script deletes generated and dependency folders to clean up disk space.
# It only deletes specific directories that can be regenerated or re-downloaded.

$directoriesToRemove = @(
    "vendor",
    "frontend\node_modules",
    "frontend\wailsjs",
    "frontend\dist"
)

Write-Host "Starting cleanup..." -ForegroundColor Cyan

foreach ($dir in $directoriesToRemove) {
    if (Test-Path -Path $dir) {
        Write-Host "Deleting $dir..."
        Remove-Item -Path $dir -Recurse -Force
        Write-Host "$dir deleted successfully." -ForegroundColor Green
    } else {
        Write-Host "$dir does not exist, skipping." -ForegroundColor Yellow
    }
}

Write-Host "Cleanup complete!" -ForegroundColor Cyan
Write-Host "Note: You will need to run 'npm install' in the frontend folder, and use 'wails dev' or 'wails build' to regenerate everything." -ForegroundColor Yellow
