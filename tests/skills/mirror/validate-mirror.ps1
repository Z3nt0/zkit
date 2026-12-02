#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$path = Join-Path $PSScriptRoot '..\..\..\skills\mirror\SKILL.md'
if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { throw "Missing required file: $path" }
$skill = Get-Content -LiteralPath $path -Raw
if ($skill -notmatch '(?m)^name: mirror\r?$') { throw 'Invalid Mirror skill name.' }
if ($skill -notmatch '(?m)^description: Use when ') { throw 'Missing Mirror trigger description.' }
if ($skill -match '(?i)\b(TODO|TBD|PLACEHOLDER)\b') { throw 'Unresolved placeholder found.' }
foreach ($phrase in @('baseline', 'before', 'nonzero', 'threshold', 'ask', 'one component at a time', 'same fixture data', 'shared part')) {
    if ($skill -notmatch [regex]::Escape($phrase)) { throw "Missing requirement: $phrase" }
}
Write-Output 'mirror structure valid'
