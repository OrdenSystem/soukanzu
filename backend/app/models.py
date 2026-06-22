"""ジェノグラム（家系相関図）のデータ構造定義。

AI（LLM）の非決定論的な出力を防ぎ、オントロジーのドリフトを起こさないために
Pydantic で厳密なスキーマを定義する。本番では LLM の構造化出力（function calling /
response_format）をこのスキーマに強制させる。
"""

from __future__ import annotations

from enum import Enum

from pydantic import BaseModel, Field


class Gender(str, Enum):
    """性別。ジェノグラムでは 男性=□（四角）/ 女性=○（円）で描画する。"""

    MALE = "male"
    FEMALE = "female"


class RelationType(str, Enum):
    """関係性の種別。"""

    MARRIAGE = "marriage"  # 婚姻（夫婦の結線）
    PARENT_CHILD = "parent_child"  # 親子（子への結線）


class Person(BaseModel):
    """人物ノード。グラフDB（Neo4j 等）のノードに相当する。"""

    id: str = Field(..., description="一意な人物ID")
    name: str = Field(..., description="表示名")
    role: str = Field(..., description="続柄ラベル（本人 / 母 / 長男 など）")
    gender: Gender
    generation: int = Field(
        ..., description="世代。0=最年長。描画時の縦位置（行）に対応する"
    )
    is_proband: bool = Field(
        default=False, description="本人（基準者）か。ジェノグラムでは二重枠で示す"
    )
    is_deceased: bool = Field(
        default=False, description="死別（故人）か。ジェノグラムでは × を重ねて示す"
    )


class Relationship(BaseModel):
    """関係エッジ。グラフDBのエッジに相当する。

    - MARRIAGE: source/target は配偶者の双方（向きに意味はない）
    - PARENT_CHILD: source=親、target=子
    """

    id: str
    type: RelationType
    source: str = Field(..., description="始点の人物ID")
    target: str = Field(..., description="終点の人物ID")


class Genogram(BaseModel):
    """ジェノグラム全体。LLM へ強制する構造化出力のルートスキーマ。"""

    people: list[Person] = Field(default_factory=list)
    relationships: list[Relationship] = Field(default_factory=list)
