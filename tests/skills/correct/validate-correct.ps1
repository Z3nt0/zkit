#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$path = Join-Path $PSScriptRoot '..\..\..\skills\correct\SKILL.md'
$skill = Get-Content -LiteralPath $path -Raw
if ($skill -notmatch '\A---\r?\nname: correct\r?\ndescription: Use when [^\r\n]+\r?\n---\r?\n') {
    throw 'Invalid Correct skill frontmatter.'
}
if ($skill -match '(?i)\b(TODO|TBD|PLACEHOLDER)\b') { throw 'Unresolved placeholder found.' }
foreach ($phrase in @('## Rework wrong work', "Shape's readback", 'nothing until it is answered', 'regression test')) {
    if (-not $skill.Contains($phrase)) { throw "Missing requirement: $phrase" }
}
Write-Output 'correct structure valid'
