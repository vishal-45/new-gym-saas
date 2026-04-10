# PostgreSQL Recovery Script (Final Attempt)
# Handles missing transaction log files in the PostgreSQL 18 data folder.
# Run this script in an ADMINISTRATOR PowerShell window.

$PG_DATA = "C:\Program Files\PostgreSQL\18\data"
$FOLDERS = @(
    "pg_commit_ts",
    "pg_dynshmem",
    "pg_serial",
    "pg_snapshots",
    "pg_stat_tmp",
    "pg_subtrans",
    "pg_twophase",
    "pg_xact"
)

Write-Host "--- PostgreSQL 18 Deep Recovery Script ---" -ForegroundColor Cyan
Write-Host "Target: $PG_DATA"

if (-not (Test-Path $PG_DATA)) {
    Write-Error "PostgreSQL data directory not found at $PG_DATA"
    exit
}

# 1. Recreate Folders
foreach ($folder in $FOLDERS) {
    $path = Join-Path $PG_DATA $folder
    if (-not (Test-Path $path)) {
        Write-Host "Creating missing folder: $folder" -ForegroundColor Yellow
        New-Item -Path $path -ItemType Directory | Out-Null
    }
}

# 2. Create zero-filled transaction status files
# PostgreSQL expects at least one segment file in these directories to start recovery.
$XACT_FILE = Join-Path $PG_DATA "pg_xact\0000"
$SUBTRANS_FILE = Join-Path $PG_DATA "pg_subtrans\0000"

if (-not (Test-Path $XACT_FILE)) {
    Write-Host "Creating dummy transaction status file: pg_xact\0000" -ForegroundColor Yellow
    $bytes = New-Object Byte[] 262144 # 256KB
    [System.IO.File]::WriteAllBytes($XACT_FILE, $bytes)
}

if (-not (Test-Path $SUBTRANS_FILE)) {
    Write-Host "Creating dummy subtransaction status file: pg_subtrans\0000" -ForegroundColor Yellow
    $bytes = New-Object Byte[] 262144 # 256KB
    [System.IO.File]::WriteAllBytes($SUBTRANS_FILE, $bytes)
}

Write-Host "`nAttempting to start PostgreSQL service..." -ForegroundColor Cyan
# Restart-Service to ensure any hung process is cleared
Restart-Service -Name "postgresql-x64-18" -ErrorAction SilentlyContinue 
Start-Service -Name "postgresql-x64-18" -ErrorAction SilentlyContinue

Start-Sleep -Seconds 2

if ((Get-Service "postgresql-x64-18").Status -eq 'Running') {
    Write-Host "SUCCESS: PostgreSQL service is now running!" -ForegroundColor Green
} else {
    Write-Host "FAILED: Service still not starting. Please check logs for new errors." -ForegroundColor Red
}

Write-Host "`n--- Recovery Complete ---"
pause
