#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$path = Join-Path $PSScriptRoot '..\..\..\skills\shape\SKILL.md'
$skill = Get-Content -LiteralPath $path -Raw
if ($skill -notmatch '(?m)^name: shape\r?$') { throw 'Invalid Shape skill name.' }
if ($skill -notmatch '(?m)^description: Use when ') { throw 'Missing Shape trigger description.' }
if ($skill -match '(?i)\b(TODO|TBD|PLACEHOLDER)\b') { throw 'Unresolved placeholder found.' }
Write-Output 'shape structure valid'
