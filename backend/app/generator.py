"""AI生成のシミュレーション（SSE ストリーム）。

本番では FastAPI の非同期処理上で LLM（AWS Bedrock / Google Vertex AI 等、
医療コンプライアンスに準拠したモデル）を呼び出し、テキスト → Pydantic 構造化 →
グラフDB保存、という流れを段階的にストリーミングする。

モックでは固定データを「解析しているように」少しずつ送出する。
"""

from __future__ import annotations

import asyncio
import json
from collections.abc import AsyncIterator

from .mock_data import build_mock_genogram

# AI が思考しているように見せるためのウェイト（秒）
STATUS_DELAY = 0.6
NODE_DELAY = 0.45
EDGE_DELAY = 0.35

# 解析ステップの演出メッセージ
STATUS_MESSAGES: list[str] = [
    "面談記録テキストを読み込み中…",
    "登場人物（エンティティ）を抽出中…",
    "続柄・世代を推定中…",
    "Pydantic スキーマへ構造化中…",
]

RELATION_PHASE_MESSAGE = "人物間の関係性（婚姻・親子）を解決中…"
DONE_MESSAGE = "ジェノグラムの生成が完了しました。"


def _sse(event: dict) -> str:
    """1イベントを SSE 形式（data: ...\\n\\n）に整形する。"""
    return f"data: {json.dumps(event, ensure_ascii=False)}\n\n"


async def generate_genogram_stream() -> AsyncIterator[str]:
    """ジェノグラムを段階的に SSE で送出する非同期ジェネレーター。"""
    genogram = build_mock_genogram()

    # 1) 解析ステップの演出
    for message in STATUS_MESSAGES:
        await asyncio.sleep(STATUS_DELAY)
        yield _sse({"type": "status", "message": message})

    # 2) 人物ノードを世代順に1人ずつ送出
    for person in sorted(genogram.people, key=lambda p: p.generation):
        await asyncio.sleep(NODE_DELAY)
        yield _sse({"type": "node", "person": person.model_dump(mode="json")})

    # 3) 関係性フェーズ
    await asyncio.sleep(STATUS_DELAY)
    yield _sse({"type": "status", "message": RELATION_PHASE_MESSAGE})

    for relationship in genogram.relationships:
        await asyncio.sleep(EDGE_DELAY)
        yield _sse(
            {"type": "edge", "relationship": relationship.model_dump(mode="json")}
        )

    # 4) 完了
    await asyncio.sleep(STATUS_DELAY)
    yield _sse({"type": "status", "message": DONE_MESSAGE})
    yield _sse({"type": "done"})
