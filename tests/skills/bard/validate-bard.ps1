#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$path = Join-Path $PSScriptRoot '..\..\..\skills\bard\SKILL.md'
$skill = Get-Content -LiteralPath $path -Raw
if ($skill -notmatch '\A---\r?\nname: bard\r?\ndescription: Use when [^\r\n]+\r?\n---\r?\n') {
    throw 'Invalid Bard skill frontmatter.'
}
if ($skill -match '(?i)\b(TODO|TBD|PLACEHOLDER)\b') { throw 'Unresolved placeholder found.' }
$ids = [regex]::Matches($skill, '(?m)^- \*\*W(\d+)\.\*\*') | ForEach-Object { [int]$_.Groups[1].Value }
if ($ids.Count -lt 10) { throw 'Prose tells catalogue is missing or incomplete.' }
if (($ids | Select-Object -Unique).Count -ne $ids.Count) { throw 'Duplicate tell IDs.' }
$readme = Get-Content -LiteralPath (Join-Path $PSScriptRoot '..\..\..\README.md') -Raw
if ($readme -notmatch [regex]::Escape('(skills/bard/SKILL.md)')) { throw 'Bard missing from README skill table.' }
Write-Output 'bard structure valid'
