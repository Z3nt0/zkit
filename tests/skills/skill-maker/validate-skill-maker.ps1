#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$skillRoot = Join-Path $PSScriptRoot '..\..\..\skills\skill-maker'
$skill = Get-Content -LiteralPath (Join-Path $skillRoot 'SKILL.md') -Raw
if ($skill -notmatch '\A---\r?\nname: skill-maker\r?\ndescription: Use when [^\r\n]+\r?\n---\r?\n') {
    throw 'Invalid Skill Maker skill frontmatter.'
}
foreach ($relative in @('SKILL.md', 'references/maintenance.md')) {
    $text = Get-Content -LiteralPath (Join-Path $skillRoot $relative) -Raw
    if ($text -match '(?i)\b(TODO|TBD|PLACEHOLDER)\b') { throw "Unresolved placeholder in $relative" }
    foreach ($link in [regex]::Matches($text, '\]\(([^)]+\.md)\)')) {
        $target = Join-Path (Split-Path (Join-Path $skillRoot $relative)) $link.Groups[1].Value
        if (-not (Test-Path -LiteralPath $target -PathType Leaf)) { throw "Broken reference: $target" }
    }
}
Write-Output 'skill-maker structure valid'
