#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$path = Join-Path $PSScriptRoot '..\..\..\skills\dig\SKILL.md'
$skill = Get-Content -LiteralPath $path -Raw
if ($skill -notmatch '(?m)^name: dig\r?$') { throw 'Invalid Dig skill name.' }
if ($skill -notmatch '(?m)^description: Use when ') { throw 'Missing Dig trigger description.' }
if ($skill -match '(?i)\b(TODO|TBD|PLACEHOLDER)\b') { throw 'Unresolved placeholder found.' }
$script = Join-Path $PSScriptRoot '..\..\..\skills\dig\scripts\dig-state.mjs'
if (-not (Test-Path -LiteralPath $script)) { throw 'Missing Dig state script.' }
Write-Output 'dig structure valid'
