#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$root = Join-Path $PSScriptRoot '..\..\..\skills\proof'
$skillPath = Join-Path $root 'SKILL.md'
if (-not (Test-Path -LiteralPath $skillPath -PathType Leaf)) {
    throw 'Proof skill entrypoint is missing.'
}
$skill = Get-Content -LiteralPath $skillPath -Raw
if ($skill -notmatch '\A---\r?\nname: proof\r?\ndescription: Use when [^\r\n]+\r?\n---\r?\n') {
    throw 'Invalid Proof skill frontmatter.'
}
$template = 'references/project-verification.md'
if (-not $skill.Contains("]($template)") -or
    -not (Test-Path -LiteralPath (Join-Path $root $template) -PathType Leaf)) {
    throw 'Proof must include and link the project verification template.'
}
Write-Output 'proof structure valid'
