#requires -Version 7.0
$ErrorActionPreference = 'Stop'

$root = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..\..\skills\forge'))
$skill = Join-Path $root 'SKILL.md'
$required = @(
    $skill,
    (Join-Path $root 'references\intake.md'),
    (Join-Path $root 'references\architecture-selection.md'),
    (Join-Path $root 'references\repository-docs.md'),
    (Join-Path $root 'references\scaffolding.md')
)
$failures = [System.Collections.Generic.List[string]]::new()

foreach ($path in $required) {
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
        $failures.Add("missing: $path")
    }
}

if (Test-Path -LiteralPath $skill) {
    $text = Get-Content -LiteralPath $skill -Raw
    if ($text -notmatch '(?ms)\A---\s*\r?\nname:\s*forge\s*\r?\ndescription:\s*(?<description>.+?)\r?\n---') {
        $failures.Add('SKILL.md frontmatter is invalid or name is not forge')
    }
    elseif ($Matches.description.Trim().Length -gt 1024) {
        $failures.Add('description exceeds 1024 characters')
    }

    foreach ($term in @('TBD', 'TODO', 'implement later', 'fill in details')) {
        if ($text -match [regex]::Escape($term)) {
            $failures.Add("forbidden placeholder: $term")
        }
    }

    foreach ($phrase in @('explicit approval', 'project-specific', 'build', 'test')) {
        if ($text -notmatch [regex]::Escape($phrase)) {
            $failures.Add("missing requirement: $phrase")
        }
    }
}

$links = @(
    (Join-Path $env:USERPROFILE '.agents\skills\forge'),
    (Join-Path $env:USERPROFILE '.claude\skills\forge')
)
foreach ($link in $links) {
    $item = Get-Item -LiteralPath $link -Force -ErrorAction SilentlyContinue
    if (-not $item) {
        $failures.Add("missing link: $link")
        continue
    }
    if ($item.LinkType -ne 'SymbolicLink') {
        $failures.Add("not a symbolic link: $link")
    }
    if (($item.Target -join '') -ne $root) {
        $failures.Add("wrong target: $link")
    }
}

if ($failures.Count) {
    $failures | ForEach-Object { Write-Error $_ }
    exit 1
}

Write-Host 'forge structure valid'
