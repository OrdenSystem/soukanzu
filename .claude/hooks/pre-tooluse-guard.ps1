# PreToolUse hook (Bash / PowerShell ツール対象):
# 未宣言（project-context.env に期待値が無い）のクラウド CLI 実行を block して
# 他プロジェクトのアカウント／プロジェクトとの混同を防ぐ。
# block 時は exit 2 + stderr に復旧/対処コマンドを出力する。
$ErrorActionPreference = 'SilentlyContinue'

# stderr を UTF-8(BOM なし) で出力する writer（PS5.1 は既定で OS の ANSI なため明示する）
$utf8NoBom = New-Object System.Text.UTF8Encoding $false
$stderr = New-Object System.IO.StreamWriter([Console]::OpenStandardError(), $utf8NoBom)
$stderr.AutoFlush = $true
function Write-Err([string]$msg) { $stderr.WriteLine($msg) }

# 1) フック入力（JSON）を stdin から読む
$raw = [Console]::In.ReadToEnd()
if (-not $raw) { exit 0 }
try { $payload = $raw | ConvertFrom-Json } catch { exit 0 }

$cmd = $payload.tool_input.command
if (-not $cmd) { exit 0 }

# 2) 一時無効化マーカー（commit 禁止）
$skip = Join-Path $PSScriptRoot '..\.skip-context-check'
if (Test-Path $skip) { exit 0 }

# 3) 期待値を project-context.env から読む（ハードコードしない）
$envFile = Join-Path $PSScriptRoot '..\project-context.env'
$ctx = @{}
if (Test-Path $envFile) {
    foreach ($line in Get-Content $envFile) {
        if ($line -match '^\s*([A-Z0-9_]+)\s*=\s*(.*)$') {
            $ctx[$matches[1]] = $matches[2].Trim()
        }
    }
}

# 4) クラウド CLI と、それを許可するために必須の期待値キーの対応
$guards = @{
    'gcloud'   = 'GCLOUD_PROJECT'
    'gsutil'   = 'GCLOUD_PROJECT'
    'bq'       = 'GCLOUD_PROJECT'
    'firebase' = 'FIREBASE_PROJECT'
    'gh'       = 'GH_ACCOUNT'
}

foreach ($cli in $guards.Keys) {
    # 単語境界でコマンド出現を検出（部分一致の誤検出を避ける）
    if ($cmd -match "\b$cli\b") {
        $key = $guards[$cli]
        if (-not $ctx[$key]) {
            Write-Err("[guard] '$cli' はこのプロジェクトで未宣言です（block）。")
            Write-Err("  他プロジェクトとの混同防止のため実行を止めました。")
            Write-Err("  使う場合: .claude/project-context.env に $key の期待値を設定してください。")
            Write-Err("  一時的に無視: .claude/.skip-context-check を作成（commit 禁止）。")
            exit 2
        }
    }
}

exit 0
