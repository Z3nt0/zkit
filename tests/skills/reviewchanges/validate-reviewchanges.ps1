$ErrorActionPreference = 'Stop'
$root = Join-Path $PSScriptRoot '..\..\..\skills\reviewchanges'
$required = @('SKILL.md', 'references\review-method.md', 'references\finding-contract.md')
foreach ($relative in $required) {
  $path = Join-Path $root $relative
  if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { Write-Error "Missing required file: $path" }
}
$skill = Get-Content -Raw (Join-Path $root 'SKILL.md')
if ($skill -notmatch '(?m)^name: reviewchanges$') { Write-Error 'Invalid skill name.' }
if ($skill -notmatch '(?m)^description: Use when ') { Write-Error 'Description must start with Use when.' }
if ($skill -match '(?i)\b(TODO|TBD|PLACEHOLDER)\b') { Write-Error 'Unresolved placeholder found.' }
Write-Output 'reviewchanges structure valid'
