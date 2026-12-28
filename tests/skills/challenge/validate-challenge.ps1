$ErrorActionPreference = 'Stop'
$root = Join-Path $PSScriptRoot '..\..\..\skills\challenge'
$required = @('SKILL.md', 'references\review-contract.md', 'references\review-format.md', 'references\automatic-reviews.md')
foreach ($relative in $required) {
  $path = Join-Path $root $relative
  if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { throw "Missing required file: $path" }
}
$skill = Get-Content -LiteralPath (Join-Path $root 'SKILL.md') -Raw
if ($skill -notmatch '(?m)^name: challenge\r?$') { throw 'Invalid Challenge skill name.' }
if ($skill -notmatch '(?m)^description: Use when ') { throw 'Missing Challenge trigger description.' }
if ($skill -match '(?i)\b(TODO|TBD|PLACEHOLDER)\b') { throw 'Unresolved scaffold found.' }
foreach ($match in [regex]::Matches($skill, '\]\((references/[^)]+)\)')) {
  if (-not (Test-Path -LiteralPath (Join-Path $root $match.Groups[1].Value) -PathType Leaf)) {
    throw "Broken reference: $($match.Groups[1].Value)"
  }
}
$format = Get-Content -LiteralPath (Join-Path $root 'references\review-format.md') -Raw
$sections = @('Intent', 'Act On', 'Consider', 'Noted', 'Dismissed', 'Agreement Map', 'Reviewed Revision', 'Verification', 'Residual Risks')
if ($format -match '(?m)^### Reviewers\r?$') { throw 'Review format must not contain a Reviewers section.' }
$previous = -1
foreach ($section in $sections) {
  $match = [regex]::Match($format, "(?m)^### $([regex]::Escape($section))\r?$")
  if (-not $match.Success) { throw "Review format is missing section: $section" }
  if ($match.Index -le $previous) { throw "Review format section out of order: $section" }
  $previous = $match.Index
}
foreach ($field in @('Location', 'Finding', 'Evidence', 'Suggestion', 'Decision')) {
  if ($format -notmatch "(?m)^\*\*$field\:\*\* ") { throw "Review format is missing finding field: $field" }
}
if ($format -match '(?m)^\*\*Reviewers:\*\*') { throw 'Inline finding fields must not include reviewer attribution.' }
$contract = Get-Content -LiteralPath (Join-Path $root 'references\review-contract.md') -Raw
foreach ($document in @(@{ Name = 'SKILL.md'; Text = $skill }, @{ Name = 'review-contract.md'; Text = $contract }, @{ Name = 'review-format.md'; Text = $format })) {
  if ($document.Text -match '(?i)\battribution\b') { throw "$($document.Name) must not ask for reviewer attribution in any output." }
}
if ($format -notmatch 'names a reviewer, provider, or model') { throw 'Review format must forbid naming reviewers, providers, or models in every output.' }
Write-Output 'challenge structure valid'
