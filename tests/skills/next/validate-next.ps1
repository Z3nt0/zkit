#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$path = Join-Path $PSScriptRoot '..\..\..\skills\next\SKILL.md'
$skill = Get-Content -LiteralPath $path -Raw
if ($skill -notmatch '(?m)^name: next\r?$') { throw 'Invalid Next skill name.' }
if ($skill -notmatch '(?m)^description: Use when ') { throw 'Missing Next trigger description.' }
if ($skill -match '(?i)\b(TODO|TBD|PLACEHOLDER)\b') { throw 'Unresolved placeholder found.' }
Write-Output 'next structure valid'
