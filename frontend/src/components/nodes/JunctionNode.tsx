import { Handle, Position } from "@xyflow/react";

// 婚姻線の中点に置く不可視のジャンクション。
// 夫婦の中点から子へ線を降ろすための起点（ジェノグラムの「子線」）。
const handleStyle = { opacity: 0, width: 1, height: 1, border: "none" } as const;

export function JunctionNode() {
  return (
    <div style={{ width: 1, height: 1 }}>
      <Handle id="t" type="target" position={Position.Top} style={handleStyle} />
      <Handle id="b" type="source" position={Position.Bottom} style={handleStyle} />
    </div>
  );
}
