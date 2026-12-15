#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$root = Join-Path $PSScriptRoot '..\..\..\skills\craft'
$skillPath = Join-Path $root 'SKILL.md'
if (-not (Test-Path -LiteralPath $skillPath -PathType Leaf)) {
    throw 'Craft skill entrypoint is missing.'
}
$skill = Get-Content -LiteralPath $skillPath -Raw
$frontmatter = [regex]::Match($skill, '\A---\r?\nname: craft\r?\ndescription: (Use when [^\r\n]+)\r?\n---\r?\n')
if (-not $frontmatter.Success -or $skill -cnotmatch '\A---\r?\nname: craft\r?\n') {
    throw 'Invalid Craft skill frontmatter.'
}
$description = $frontmatter.Groups[1].Value
if ($description.Length -gt 1024) { throw 'Craft description exceeds 1024 characters.' }
if ($description -match ': |\s#') { throw 'Craft description needs quoting: it contains a YAML separator.' }
foreach ($reference in @('slop.md', 'dashboards.md', 'audit.md', 'prototype.md', 'platforms.md', 'recommended-skills.md')) {
    $relative = "references/$reference"
    if (-not $skill.Contains("]($relative)") -or
        -not (Test-Path -LiteralPath (Join-Path $root $relative) -PathType Leaf)) {
        throw "Craft must include and link $relative."
    }
}
$designGuide = '../../sdlc/architecture-and-design/design-engineering.md'
if (-not $skill.Contains("]($designGuide)") -or
    -not (Test-Path -LiteralPath (Join-Path $root $designGuide) -PathType Leaf)) {
    throw 'Craft must link the shared design-engineering guide.'
}
$designContent = Get-Content -LiteralPath (Join-Path $root $designGuide) -Raw
if (-not $designContent.Contains('](ui-design-spec.md)') -or
    -not (Test-Path -LiteralPath (Join-Path $root '../../sdlc/architecture-and-design/ui-design-spec.md') -PathType Leaf)) {
    throw 'Design engineering must link its project specification template.'
}
$files = @($skillPath) + @(Get-ChildItem -LiteralPath (Join-Path $root 'references') -File | ForEach-Object FullName)
foreach ($file in $files) {
    if ((Get-Content -LiteralPath $file -Raw) -match '(?i)\b(TODO|TBD|PLACEHOLDER)\b') {
        throw "Unresolved placeholder in $file."
    }
}
foreach ($phrase in @('Mirror', 'Proof', 'unverified', 'Ask before', 'every state', 'throwaway', 'library-owner skill', 'mobile', 'desktop', 'capture', 'outside the repository', 'Prototype', 'final version')) {
    if ($skill -cnotmatch [regex]::Escape($phrase)) { throw "Missing requirement: $phrase" }
}
$dashboards = Get-Content -LiteralPath (Join-Path $root 'references/dashboards.md') -Raw
foreach ($phrase in @('URL', 'minor units', 'UTC', 'Stale', 'reporting timezone', 'approval', 'sensitive')) {
    if ($dashboards -cnotmatch [regex]::Escape($phrase)) { throw "Dashboard reference missing: $phrase" }
}
$slop = Get-Content -LiteralPath (Join-Path $root 'references/slop.md') -Raw
$ids = [regex]::Matches($slop, '(?m)^- \*\*([A-Z])(\d+)\.\*\*') | ForEach-Object { $_.Groups[1].Value + $_.Groups[2].Value }
foreach ($group in @('V', 'S', 'C', 'K', 'D')) {
    if (-not ($ids | Where-Object { $_ -like "$group*" })) { throw "Slop catalogue has no $group rules." }
}
if (($ids | Sort-Object -Unique).Count -ne $ids.Count) { throw 'Slop rule IDs must be unique.' }
$companions = Get-Content -LiteralPath (Join-Path $root 'references/recommended-skills.md') -Raw
foreach ($phrase in @('design-taste-frontend', 'Leonxlnx/taste-skill', 'not for app screens', '.taste-skill/', 'read-only diagnostic')) {
    if ($companions -cnotmatch [regex]::Escape($phrase)) { throw "Companion reference missing: $phrase" }
}
$audit = Get-Content -LiteralPath (Join-Path $root 'references/audit.md') -Raw
foreach ($phrase in @('P0', 'P3', 'file:line', 'rule ID', 'unverified')) {
    if ($audit -cnotmatch [regex]::Escape($phrase)) { throw "Audit reference missing: $phrase" }
}
Write-Output 'craft structure valid'
