"""モック用の仮データ。

本番ではここを LLM 解析（Salesforce の面談記録テキスト等 → Pydantic 構造化出力）に
差し替える。モックでは AI 解析結果を固定値として返す。

家族構成:
    祖父 ─┐
          父（本人） ═══ 母
                │
        ┌───────┼───────┐
       長男     長女    次女
        │
      ┌─┴─┐
    孫(男) 孫(女・死別)
"""

from __future__ import annotations

from .models import Gender, Genogram, Person, RelationType, Relationship

# --- 人物（世代順に定義: generation 0 が最年長） ---
PEOPLE: list[Person] = [
    Person(
        id="grandfather",
        name="祖父",
        role="祖父",
        gender=Gender.MALE,
        generation=0,
    ),
    Person(
        id="father",
        name="父",
        role="本人",
        gender=Gender.MALE,
        generation=1,
        is_proband=True,
    ),
    Person(
        id="mother",
        name="母",
        role="母",
        gender=Gender.FEMALE,
        generation=1,
    ),
    Person(
        id="son1",
        name="長男",
        role="長男",
        gender=Gender.MALE,
        generation=2,
    ),
    Person(
        id="daughter1",
        name="長女",
        role="長女",
        gender=Gender.FEMALE,
        generation=2,
    ),
    Person(
        id="daughter2",
        name="次女",
        role="次女",
        gender=Gender.FEMALE,
        generation=2,
    ),
    Person(
        id="grandson",
        name="孫（男）",
        role="孫",
        gender=Gender.MALE,
        generation=3,
    ),
    Person(
        id="granddaughter",
        name="孫（女）",
        role="孫・死別",
        gender=Gender.FEMALE,
        generation=3,
        is_deceased=True,
    ),
]

# --- 関係性 ---
RELATIONSHIPS: list[Relationship] = [
    # 婚姻
    Relationship(
        id="m-father-mother",
        type=RelationType.MARRIAGE,
        source="father",
        target="mother",
    ),
    # 祖父 → 父
    Relationship(
        id="pc-grandfather-father",
        type=RelationType.PARENT_CHILD,
        source="grandfather",
        target="father",
    ),
    # 父母 → 子3人
    Relationship(
        id="pc-father-son1",
        type=RelationType.PARENT_CHILD,
        source="father",
        target="son1",
    ),
    Relationship(
        id="pc-father-daughter1",
        type=RelationType.PARENT_CHILD,
        source="father",
        target="daughter1",
    ),
    Relationship(
        id="pc-father-daughter2",
        type=RelationType.PARENT_CHILD,
        source="father",
        target="daughter2",
    ),
    # 長男 → 孫2人
    Relationship(
        id="pc-son1-grandson",
        type=RelationType.PARENT_CHILD,
        source="son1",
        target="grandson",
    ),
    Relationship(
        id="pc-son1-granddaughter",
        type=RelationType.PARENT_CHILD,
        source="son1",
        target="granddaughter",
    ),
]


def build_mock_genogram() -> Genogram:
    """モックのジェノグラム全体を返す。"""
    return Genogram(people=PEOPLE, relationships=RELATIONSHIPS)
