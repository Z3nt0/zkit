#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$path = Join-Path $PSScriptRoot '..\..\..\skills\tango\SKILL.md'
$skill = Get-Content -LiteralPath $path -Raw
if ($skill -notmatch '(?m)^name: tango\r?$') { throw 'Invalid Tango skill name.' }
if ($skill -notmatch '(?m)^description: Use when ') { throw 'Missing Tango trigger description.' }
if ($skill -match '(?i)\b(TODO|TBD|PLACEHOLDER)\b') { throw 'Unresolved placeholder found.' }
Write-Output 'tango structure valid'