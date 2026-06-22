# SessionStart hook: 軽量・ノンブロッキング。
# 外部 CLI を一切呼ばず、期待コンテキストを 1 行表示するだけ。
# 実ガードは pre-tooluse-guard.ps1 が担う。
$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$envFile = Join-Path $PSScriptRoot '..\project-context.env'
if (Test-Path $envFile) {
    $sf  = (Select-String -Path $envFile -Pattern '^SALESFORCE_ORG_ALIAS=(.*)$').Matches.Groups[1].Value
    $neo = (Select-String -Path $envFile -Pattern '^NEO4J_URI=(.*)$').Matches.Groups[1].Value
    if (-not $sf)  { $sf  = '(未設定)' }
    if (-not $neo) { $neo = '(未設定)' }
    Write-Host "[context] soukannzu | Salesforce:$sf | Neo4j:$neo | 詳細: .claude/project-context.env"
}
else {
    Write-Host "[context] .claude/project-context.env が見つかりません"
}

exit 0
