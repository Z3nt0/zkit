# Add to your PowerShell profile ($PROFILE) to catch rule drift automatically.
# Set ZKIT_HOME to your zkit checkout, or keep the checkout at ~/zkit.
# Silent when the deployed copy matches the checkout; warns once when it does not.
#
#   notepad $PROFILE     # then paste the block below

$__zkitHome = if ($env:ZKIT_HOME) { $env:ZKIT_HOME } else { Join-Path $HOME 'zkit' }
$__zkitSync = Join-Path $__zkitHome 'scripts\windows\sync.ps1'
if (Test-Path -LiteralPath $__zkitSync) {
    & $__zkitSync -Check *> $null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "zkit rules are out of sync - run: pwsh -File `"$__zkitSync`"" -ForegroundColor Yellow
    }
}
