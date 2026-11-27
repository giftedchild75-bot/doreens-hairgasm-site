# Creates (or resets) an admin login on the LIVE store database.
# Run it in your own PowerShell window from the web folder:
#   powershell -ExecutionPolicy Bypass -File scripts\create-admin-live.ps1
# It asks for the email and password; the password is never shown or saved.
$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

$email = Read-Host "Admin email"
$name = Read-Host "Name shown in the admin (e.g. Doreen)"
$secure = Read-Host "Password (at least 10 characters)" -AsSecureString
$plain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))

$tmp = Join-Path $env:TEMP ("dh-prod-" + [guid]::NewGuid() + ".env")
try {
  vercel env pull $tmp --environment=production --yes | Out-Null
  $line = Get-Content $tmp | Where-Object { $_ -like "DATABASE_URL_UNPOOLED=*" }
  $env:DATABASE_URL = ($line -replace "^DATABASE_URL_UNPOOLED=", "").Trim('"')
  $env:ADMIN_EMAIL = $email
  $env:ADMIN_NAME = $name
  $env:ADMIN_ROLE = "owner"
  $env:ADMIN_PASSWORD = $plain
  npm run admin:create
} finally {
  Remove-Item $tmp -ErrorAction SilentlyContinue
  Remove-Item Env:DATABASE_URL, Env:ADMIN_PASSWORD, Env:ADMIN_EMAIL, Env:ADMIN_NAME, Env:ADMIN_ROLE -ErrorAction SilentlyContinue
  $plain = $null
}
