# Add to your PowerShell profile ($PROFILE) to catch rule drift automatically.
# Silent when the deployed copy matches ~/.ai; warns once when it does not.
#
#   notepad $PROFILE     # then paste the block below

$__aiSync = Join-Path $HOME '.ai\scripts\windows\sync.ps1'
if (Test-Path -LiteralPath $__aiSync) {
    & $__aiSync -Check *> $null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "~/.ai rules are out of sync - run: pwsh -File `$HOME\.ai\scripts\windows\sync.ps1" -ForegroundColor Yellow
    }
}
