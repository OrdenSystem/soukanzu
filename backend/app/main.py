"""FastAPI エントリポイント。

ジェノグラム生成 API を提供する。AI 推論は処理が重い想定のため、
FastAPI の非同期処理（asyncio）で捌く構成にしている。
"""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from .generator import generate_genogram_stream
from .mock_data import build_mock_genogram
from .models import Genogram

app = FastAPI(
    title="Genogram Generator (Mock)",
    description="面談記録 → AI解析 → ジェノグラム生成 のモック API",
    version="0.1.0",
)

# Vite 開発サーバー（フロントエンド）からのアクセスを許可
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health() -> dict[str, str]:
    """ヘルスチェック。"""
    return {"status": "ok"}


@app.get("/api/genogram", response_model=Genogram)
async def get_genogram() -> Genogram:
    """ジェノグラム全体を一括取得（非ストリーミング）。"""
    return build_mock_genogram()


@app.get("/api/generate")
async def generate() -> StreamingResponse:
    """AI生成をシミュレートし、ノード・エッジを SSE で段階的に送出する。"""
    return StreamingResponse(
        generate_genogram_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",  # プロキシのバッファリング抑止
        },
    )
