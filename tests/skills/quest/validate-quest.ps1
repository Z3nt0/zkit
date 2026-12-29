#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$path = Join-Path $PSScriptRoot '..\..\..\skills\quest\SKILL.md'
$skill = Get-Content -LiteralPath $path -Raw
if ($skill -notmatch '\A---\r?\nname: quest\r?\ndescription: Use when [^\r\n]+\r?\n---\r?\n') {
    throw 'Invalid Quest skill frontmatter.'
}
if ($skill -match '(?i)\b(TODO|TBD|PLACEHOLDER)\b') { throw 'Unresolved placeholder found.' }
foreach ($phrase in @('docs/project-goals.md', 'approv', 'inferred', 'non-goals', 'verification bar')) {
    if ($skill -notmatch [regex]::Escape($phrase)) { throw "Missing requirement: $phrase" }
}
$readme = Get-Content -LiteralPath (Join-Path $PSScriptRoot '..\..\..\README.md') -Raw
if ($readme -notmatch [regex]::Escape('(skills/quest/SKILL.md)')) { throw 'Quest missing from README skill table.' }
foreach ($consumer in @('shape', 'next', 'overdrive', 'forge', 'debrief')) {
    $text = Get-Content -LiteralPath (Join-Path $PSScriptRoot "..\..\..\skills\$consumer\SKILL.md") -Raw
    if ($text -notmatch '(?i)project goals') { throw "$consumer does not read the project goals." }
}
Write-Output 'quest structure valid'
