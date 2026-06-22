// バックエンド（Pydantic）と対応するフロントエンドの型定義。

export type Gender = "male" | "female";

export type RelationType = "marriage" | "parent_child";

export interface Person {
  id: string;
  name: string;
  role: string;
  gender: Gender;
  generation: number;
  is_proband: boolean;
  is_deceased: boolean;
}

export interface Relationship {
  id: string;
  type: RelationType;
  source: string;
  target: string;
}

// SSE で届くイベント。
export type GenerateEvent =
  | { type: "status"; message: string }
  | { type: "node"; person: Person }
  | { type: "edge"; relationship: Relationship }
  | { type: "done" };

// PersonNode に渡すデータ。
export interface PersonNodeData {
  name: string;
  role: string;
  gender: Gender;
  isProband: boolean;
  isDeceased: boolean;
  [key: string]: unknown;
}
