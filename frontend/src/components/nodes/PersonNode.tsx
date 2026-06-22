import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { PersonNodeData } from "../../types";

// ジェノグラム記法の人物ノード。
//   男性 = □（四角） / 女性 = ○（円）
//   本人 = 二重枠 / 死別（故人） = × を重ねる
const SIZE = 66;

const handleStyle = { opacity: 0, width: 1, height: 1, border: "none" } as const;

export function PersonNode({ data }: NodeProps) {
  const d = data as PersonNodeData;
  const isFemale = d.gender === "female";

  const shapeStyle: React.CSSProperties = {
    width: SIZE,
    height: SIZE,
    boxSizing: "border-box",
    background: "var(--node-bg)",
    borderColor: d.isProband ? "var(--accent)" : "var(--node-border)",
    borderStyle: "solid",
    borderWidth: d.isProband ? 3 : 2,
    borderRadius: isFemale ? "50%" : 8,
    boxShadow: d.isProband
      ? "0 0 0 4px var(--node-bg), 0 0 0 6px var(--accent), 0 6px 18px rgba(15,23,42,0.18)"
      : "0 4px 12px rgba(15,23,42,0.12)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Handle id="t" type="target" position={Position.Top} style={handleStyle} />
      <Handle id="l" type="target" position={Position.Left} style={handleStyle} />
      <Handle id="r" type="source" position={Position.Right} style={handleStyle} />
      <Handle id="b" type="source" position={Position.Bottom} style={handleStyle} />

      <div style={shapeStyle}>
        {d.isProband && (
          <span
            title="本人"
            style={{ fontSize: 11, fontWeight: 700, color: "var(--accent)" }}
          >
            本人
          </span>
        )}
        {d.isDeceased && (
          <svg
            width={SIZE}
            height={SIZE}
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <line x1={8} y1={8} x2={SIZE - 8} y2={SIZE - 8} stroke="var(--deceased)" strokeWidth={2.5} />
            <line x1={SIZE - 8} y1={8} x2={8} y2={SIZE - 8} stroke="var(--deceased)" strokeWidth={2.5} />
          </svg>
        )}
      </div>

      <div className="person-label">
        <span className="person-name">{d.name}</span>
        <span className="person-role">{d.role}</span>
      </div>
    </div>
  );
}
