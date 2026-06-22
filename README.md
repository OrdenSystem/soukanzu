# 家系相関図ジェネレーター（モック版）

「AI生成」ボタンを押すと、AI解析をシミュレートしながらジェノグラム（家系相関図）が
段階的に描画されるモック。技術選定資料の推奨スタックの最小スキャフォールド。

- **バックエンド**: FastAPI + Pydantic（仮データを SSE でストリーミング返却）
- **フロントエンド**: React + React Flow（`@xyflow/react`）+ 自前のジェノグラム配置

## 仮データ（家族構成）

```
祖父 ─┐
      父（本人） ═══ 母
            │
    ┌───────┼───────┐
   長男     長女    次女
    │
  ┌─┴─┐
孫(男) 孫(女・死別)
```

ジェノグラム記法: 男性=□ / 女性=○ / 本人=二重枠 / 死別=× / 婚姻線・子線。

## 起動方法

### 1. バックエンド（FastAPI / ポート 8000）

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000 --reload
```

### 2. フロントエンド（Vite / ポート 5173）

```powershell
cd frontend
npm install
npm run dev
```

ブラウザで **http://localhost:5173** を開く（Vite は IPv6 `::1` にバインドするため
`127.0.0.1` ではなく `localhost` を使用）。`/api` は Vite が FastAPI(8000) へプロキシする。

## 動作フロー

1. ブラウザの「AI生成」を押下
2. フロントが `GET /api/generate`（EventSource / SSE）に接続
3. バックが解析ステップ → 人物ノード → 関係エッジ → 完了、を遅延付きで送出
4. フロントは受信のたびにレイアウトを再計算し、ノードが定位置へ滑り込む

## 構成

```
backend/
  app/
    main.py        FastAPI エントリ・CORS・ルーティング
    models.py      Pydantic スキーマ（LLM の構造化出力の強制先）
    mock_data.py   仮データ（本番は LLM 解析に差し替え）
    generator.py   SSE ストリーム（AI生成のシミュレーション）
frontend/
  src/
    App.tsx                  画面・状態管理・SSE受信
    lib/api.ts               SSE クライアント
    lib/layout.ts            ジェノグラム配置計算（世代=縦/夫婦=隣接/子=中点降下）
    components/GenogramCanvas.tsx  React Flow ラッパ
    components/AiLogPanel.tsx      AI解析ログ
    components/nodes/PersonNode.tsx  人物ノード（□○・本人・死別×）
    components/nodes/JunctionNode.tsx 婚姻線の中点（子線の起点）
```

## 本番化の方針（資料準拠）

- `mock_data.py` → LLM 解析（Salesforce 面談記録テキスト → Pydantic 構造化出力）
- データ永続化 → Neo4j（ノード/エッジ）
- レイアウト → 規模拡大時は GoJS `GenogramLayout` か ELK.js に置換可能
  （現状は小規模向けの自前配置）
- LLM → AWS Bedrock / Google Vertex AI 等（医療コンプライアンス準拠）
