#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$skillRoot = Join-Path $PSScriptRoot '..\..\..\skills\overdrive'
$skill = Get-Content -LiteralPath (Join-Path $skillRoot 'SKILL.md') -Raw
if ($skill -notmatch '\A---\r?\nname: overdrive\r?\ndescription: Use when [^\r\n]+\r?\n---\r?\n') {
    throw 'Invalid Overdrive skill frontmatter.'
}
if ($skill -match '(?i)\b(TODO|TBD|PLACEHOLDER)\b') { throw 'Unresolved placeholder found.' }
$policy = Get-Content -LiteralPath (Join-Path $skillRoot 'agents\openai.yaml') -Raw
if ($policy -notmatch '\Apolicy:\r?\n  allow_implicit_invocation: false\s*\z') {
    throw 'Overdrive must disable implicit Codex invocation.'
}
Write-Output 'overdrive structure valid'
