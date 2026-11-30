param(
    [string]$Prefix = "SHOP"
)

$chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$segments = @()

for ($s = 0; $s -lt 3; $s++) {
    $seg = ""
    $bytes = New-Object byte[] 4
    $rng.GetBytes($bytes)
    for ($i = 0; $i -lt 4; $i++) {
        $seg += $chars[$bytes[$i] % $chars.Length]
    }
    $segments += $seg
}

$key = "$Prefix-" + ($segments -join "-")
$sha256 = [System.Security.Cryptography.SHA256]::Create()
$keyBytes = [System.Text.Encoding]::UTF8.GetBytes($key.ToUpper())
$hashBytes = $sha256.ComputeHash($keyBytes)
$hash = -join ($hashBytes | ForEach-Object { $_.ToString("x2") })

Write-Host "`n=======================================" -ForegroundColor Cyan
Write-Host "  Shop Manager - License Key Generator" -ForegroundColor Yellow
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host "  License Key : $key" -ForegroundColor Green
Write-Host "  SHA-256 Hash: $hash" -ForegroundColor Magenta
Write-Host "---------------------------------------"
Write-Host "  1. Provide the KEY to the shop owner."
Write-Host "  2. Insert HASH & Gmail in config/licenses.js."
Write-Host "  3. Commit and push to deploy.`n"
