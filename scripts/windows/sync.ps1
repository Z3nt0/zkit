#requires -Version 5.1
<#
.SYNOPSIS
  Copies AGENTS.md and rules/ into the locations Claude Code reads: CLAUDE_CONFIG_DIR
  when it is set, otherwise ~/.claude.
.DESCRIPTION
  Copies rather than symlinks: Cowork desktop sessions skip a symlinked
  ~/.claude/CLAUDE.md. Because it copies, the destination goes stale whenever this
  folder is edited without re-running. Use -Check to detect that.

  rules/ is walked recursively and its folder structure is preserved, so
  rules/lang/csharp.md lands at .claude/rules/lang/csharp.md. Claude Code discovers
  rule files recursively, so the nesting is purely for human organisation.
.PARAMETER Repo
  Target a repository's .claude instead of the user profile.
.PARAMETER Check
  Report drift and exit without writing. Exit code 1 if anything is out of date.
.EXAMPLE
  pwsh -File scripts\windows\sync.ps1
.EXAMPLE
  pwsh -File scripts\windows\sync.ps1 -Check
#>
param(
    [string]$Repo,
    [switch]$Check
)

$ErrorActionPreference = 'Stop'
$src      = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..\..')).ProviderPath
$srcRules = Join-Path $src 'rules'

if ($Repo) {
    if (-not (Test-Path -LiteralPath $Repo)) { throw "Repo not found: $Repo" }
    $destDir = Join-Path $Repo '.claude'
} elseif ($env:CLAUDE_CONFIG_DIR) {
    $destDir = [IO.Path]::GetFullPath($env:CLAUDE_CONFIG_DIR)
} else {
    $destDir = Join-Path $env:USERPROFILE '.claude'
}
$rulesDir = Join-Path $destDir 'rules'

function Get-Sha($path) {
    if (-not (Test-Path -LiteralPath $path)) { return $null }
    (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash
}
function Get-Rel($full, $root) { $full.Substring($root.Length).TrimStart('\', '/') }

# source -> destination, keyed by the label shown in output
$plan = @()
$plan += [pscustomobject]@{
    Label  = 'CLAUDE.md'
    Source = Join-Path $src 'AGENTS.md'
    Dest   = Join-Path $destDir 'CLAUDE.md'
}
Get-ChildItem -LiteralPath $srcRules -Filter *.md -Recurse -File |
    Sort-Object FullName | ForEach-Object {
        $rel = Get-Rel $_.FullName $srcRules
        $plan += [pscustomobject]@{
            Label  = "rules/$($rel -replace '\\','/')"
            Source = $_.FullName
            Dest   = Join-Path $rulesDir $rel
        }
    }

foreach ($p in $plan) {
    $isInstructionLink = $p.Label -eq 'CLAUDE.md' -and
        (Get-Item -LiteralPath $p.Dest -Force -ErrorAction SilentlyContinue).LinkType
    $state = if ($isInstructionLink)                           { 'outdated' }
             elseif (-not (Test-Path -LiteralPath $p.Dest))     { 'missing'  }
             elseif ((Get-Sha $p.Source) -ne (Get-Sha $p.Dest)) { 'outdated' }
             else                                              { 'current'  }
    $p | Add-Member -NotePropertyName State -NotePropertyValue $state
}
$stale = @($plan | Where-Object State -ne 'current').Count

# Rule files in the destination with no counterpart here keep loading forever.
$orphans = @()
if (Test-Path -LiteralPath $rulesDir) {
    $known = @(Get-ChildItem -LiteralPath $srcRules -Filter *.md -Recurse -File |
               ForEach-Object { Get-Rel $_.FullName $srcRules })
    $orphans = Get-ChildItem -LiteralPath $rulesDir -Filter *.md -Recurse -File |
        Where-Object { $known -notcontains (Get-Rel $_.FullName $rulesDir) }
}

Write-Host "source: $src"
Write-Host "target: $destDir"
Write-Host ""

if ($Check) {
    foreach ($p in $plan) {
        $mark = switch ($p.State) { 'current' {'  ok   '} 'outdated' {' STALE '} 'missing' {'MISSING'} }
        Write-Host ("{0}  {1}" -f $mark, $p.Label)
    }
    foreach ($o in $orphans) { Write-Warning "orphan (loads but has no source here): $($o.FullName)" }
    Write-Host ""
    if ($stale -gt 0) {
        Write-Host "$stale file(s) out of date. Run without -Check to sync." -ForegroundColor Yellow
        exit 1
    }
    Write-Host "Up to date." -ForegroundColor Green
    exit 0
}

$claudeMd = Join-Path $destDir 'CLAUDE.md'
New-Item -ItemType Directory -Force -Path $destDir | Out-Null
if ((Get-Item -LiteralPath $claudeMd -Force -ErrorAction SilentlyContinue).LinkType) {
    Write-Warning "$claudeMd is a link. Removing so a real file is written (Cowork skips links)."
    Remove-Item -LiteralPath $claudeMd -Force
}

foreach ($p in $plan) {
    if ($p.State -eq 'current') {
        Write-Host ("  ok     {0}" -f $p.Label)
        continue
    }
    New-Item -ItemType Directory -Force -Path (Split-Path $p.Dest -Parent) | Out-Null
    Copy-Item -LiteralPath $p.Source -Destination $p.Dest -Force
    Write-Host ("wrote    {0}" -f $p.Label) -ForegroundColor Green
}

foreach ($o in $orphans) {
    Write-Warning "orphan rule still loading: $($o.FullName) - delete it if it is no longer wanted."
}

Write-Host ""
Write-Host "Done. Run /context in a Claude Code session and check 'Memory files'."
