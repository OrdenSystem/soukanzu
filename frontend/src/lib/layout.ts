// ジェノグラム専用のレイアウト計算。
//
// 本番では React Flow + ELK.js、または GoJS の GenogramLayout に置き換える想定。
// モックでは家族規模が小さいため、ジェノグラム慣習（世代=縦 / 夫婦は隣接 /
// 子は夫婦の中点から降下）を満たす決定論的な配置を自前で実装する。
//
// 部分的なグラフ（ノードのみ／エッジが未着）でも破綻しないよう防御的に組む。
// これにより、SSE で人物が先に届き、関係性が後から届くと、ノードが定位置へ
// 滑り込む演出（CSS transition）が成立する。

import { type Edge, type Node, MarkerType } from "@xyflow/react";
import type { Person, PersonNodeData, Relationship } from "../types";

const NODE = 66; // ノードの一辺（px）
const ROW = 170; // 世代間の縦間隔
const SIBLING_GAP = 54; // きょうだいユニット間の横間隔
const COUPLE_CENTER_DIST = 140; // 夫婦のノード中心間距離（婚姻線の長さ）
const PAD = 60; // 全体の余白

interface Unit {
  key: string;
  members: string[]; // 1人（単身）or 2人（夫婦）。夫婦は [男, 女] の順
  topConnector: string; // 親からの子線が接続する血縁メンバー
  generation: number;
}

interface LayoutResult {
  nodes: Node[];
  edges: Edge[];
}

export function computeGenogramLayout(
  people: Person[],
  relationships: Relationship[],
): LayoutResult {
  if (people.length === 0) return { nodes: [], edges: [] };

  const byId = new Map(people.map((p) => [p.id, p]));

  // --- 関係マップ ---
  const partnerOf = new Map<string, string>();
  const parentToChildren = new Map<string, string[]>();
  const childToParents = new Map<string, string[]>();

  for (const rel of relationships) {
    if (!byId.has(rel.source) || !byId.has(rel.target)) continue; // 未着ノードは無視
    if (rel.type === "marriage") {
      partnerOf.set(rel.source, rel.target);
      partnerOf.set(rel.target, rel.source);
    } else {
      pushTo(parentToChildren, rel.source, rel.target);
      pushTo(childToParents, rel.target, rel.source);
    }
  }

  // --- ユニット構築（夫婦 or 単身） ---
  const unitOf = new Map<string, Unit>();
  const units: Unit[] = [];
  for (const person of people) {
    if (unitOf.has(person.id)) continue;
    const partnerId = partnerOf.get(person.id);
    let members: string[];
    if (partnerId && byId.has(partnerId) && !unitOf.has(partnerId)) {
      members = orderByGender(person, byId.get(partnerId)!);
    } else {
      members = [person.id];
    }
    // 親を持つ（血縁の子である）メンバーを子線の接続点にする
    const topConnector =
      members.find((m) => (childToParents.get(m)?.length ?? 0) > 0) ??
      members[0];
    const unit: Unit = {
      key: members.join("_"),
      members,
      topConnector,
      generation: byId.get(members[0])!.generation,
    };
    units.push(unit);
    for (const m of members) unitOf.set(m, unit);
  }

  const childUnitsOf = (unit: Unit): Unit[] => {
    const seen = new Set<string>();
    const result: Unit[] = [];
    for (const m of unit.members) {
      for (const childId of parentToChildren.get(m) ?? []) {
        const cu = unitOf.get(childId);
        if (cu && !seen.has(cu.key)) {
          seen.add(cu.key);
          result.push(cu);
        }
      }
    }
    return result;
  };

  // ルート = どのメンバーも（既知の）親を持たないユニット
  const roots = units.filter((u) =>
    u.members.every((m) => (childToParents.get(m)?.length ?? 0) === 0),
  );

  // --- 再帰配置（中心座標で計算） ---
  const centerPos = new Map<string, { x: number; y: number }>();
  const visited = new Set<string>();

  const unitWidth = (unit: Unit): number =>
    unit.members.length === 2 ? COUPLE_CENTER_DIST + NODE : NODE;

  const placeMembers = (unit: Unit, centerX: number) => {
    const y = unit.generation * ROW;
    if (unit.members.length === 2) {
      centerPos.set(unit.members[0], { x: centerX - COUPLE_CENTER_DIST / 2, y });
      centerPos.set(unit.members[1], { x: centerX + COUPLE_CENTER_DIST / 2, y });
    } else {
      centerPos.set(unit.members[0], { x: centerX, y });
    }
  };

  const layoutUnit = (unit: Unit, leftX: number): number => {
    if (visited.has(unit.key)) return unitWidth(unit);
    visited.add(unit.key);

    const ownW = unitWidth(unit);
    const childUnits = childUnitsOf(unit);

    if (childUnits.length === 0) {
      placeMembers(unit, leftX + ownW / 2);
      return ownW;
    }

    let cursor = leftX;
    const anchors: number[] = [];
    for (const cu of childUnits) {
      const w = layoutUnit(cu, cursor);
      anchors.push(centerPos.get(cu.topConnector)!.x);
      cursor += w + SIBLING_GAP;
    }
    cursor -= SIBLING_GAP;
    const childrenSpan = cursor - leftX;
    const desiredCenter = anchors.reduce((a, b) => a + b, 0) / anchors.length;
    placeMembers(unit, desiredCenter);
    return Math.max(childrenSpan, ownW);
  };

  let rootCursor = 0;
  for (const root of roots) {
    const w = layoutUnit(root, rootCursor);
    rootCursor += w + SIBLING_GAP;
  }
  // 連結できなかった残り（理論上は無いが防御的に）
  for (const unit of units) {
    if (!visited.has(unit.key)) {
      const w = layoutUnit(unit, rootCursor);
      rootCursor += w + SIBLING_GAP;
    }
  }

  // 左端を PAD に正規化
  const minX = Math.min(...[...centerPos.values()].map((p) => p.x - NODE / 2));
  const dx = PAD - minX;

  // --- React Flow ノード生成 ---
  const nodes: Node[] = people.map((p) => {
    const c = centerPos.get(p.id)!;
    const data: PersonNodeData = {
      name: p.name,
      role: p.role,
      gender: p.gender,
      isProband: p.is_proband,
      isDeceased: p.is_deceased,
    };
    return {
      id: p.id,
      type: "person",
      position: { x: c.x - NODE / 2 + dx, y: c.y + PAD },
      data,
      draggable: false,
      selectable: false,
    };
  });

  // 夫婦ユニットの中点に子線の起点となるジャンクションを置く
  const junctionIdByMember = new Map<string, string>();
  for (const unit of units) {
    if (unit.members.length !== 2) continue;
    if (childUnitsOf(unit).length === 0) continue;
    const a = centerPos.get(unit.members[0])!;
    const b = centerPos.get(unit.members[1])!;
    const midX = (a.x + b.x) / 2 + dx;
    const midY = a.y + PAD + NODE / 2; // 婚姻線の高さ（ノード縦中央）
    const jid = `jct-${unit.key}`;
    for (const m of unit.members) junctionIdByMember.set(m, jid);
    nodes.push({
      id: jid,
      type: "junction",
      position: { x: midX, y: midY },
      data: {},
      draggable: false,
      selectable: false,
    });
  }

  // --- エッジ生成 ---
  const edges: Edge[] = [];
  for (const rel of relationships) {
    if (!byId.has(rel.source) || !byId.has(rel.target)) continue;
    if (rel.type === "marriage") {
      const [male, female] = orderByGender(
        byId.get(rel.source)!,
        byId.get(rel.target)!,
      );
      edges.push({
        id: rel.id,
        source: male,
        sourceHandle: "r",
        target: female,
        targetHandle: "l",
        type: "straight",
        style: { stroke: "#475569", strokeWidth: 2 },
      });
    } else {
      // 親が夫婦ならジャンクションから、単身なら親ノードから子へ降ろす
      const fromJunction = junctionIdByMember.get(rel.source);
      edges.push({
        id: rel.id,
        source: fromJunction ?? rel.source,
        sourceHandle: "b",
        target: rel.target,
        targetHandle: "t",
        type: "step",
        style: { stroke: "#64748b", strokeWidth: 1.6 },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#64748b", width: 14, height: 14 },
      });
    }
  }

  return { nodes, edges };
}

// --- helpers ---

function pushTo(map: Map<string, string[]>, key: string, value: string) {
  const arr = map.get(key);
  if (arr) arr.push(value);
  else map.set(key, [value]);
}

/** 夫婦を [男, 女] の順（男性が左）に並べる。同性は元の順。 */
function orderByGender(a: Person, b: Person): string[] {
  if (a.gender === "male" && b.gender === "female") return [a.id, b.id];
  if (a.gender === "female" && b.gender === "male") return [b.id, a.id];
  return [a.id, b.id];
}
