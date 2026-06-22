import { useEffect } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import { PersonNode } from "./nodes/PersonNode";
import { JunctionNode } from "./nodes/JunctionNode";

const nodeTypes = { person: PersonNode, junction: JunctionNode };

interface Props {
  nodes: Node[];
  edges: Edge[];
}

// ノードが増える／再配置されるたびに画面に収める。
function FitOnChange({ count }: { count: number }) {
  const { fitView } = useReactFlow();
  useEffect(() => {
    if (count === 0) return;
    const t = setTimeout(() => {
      void fitView({ duration: 500, padding: 0.2 });
    }, 60);
    return () => clearTimeout(t);
  }, [count, fitView]);
  return null;
}

function Inner({ nodes, edges }: Props) {
  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      fitView
      minZoom={0.2}
      maxZoom={1.6}
      nodesDraggable={false}
      nodesConnectable={false}
      proOptions={{ hideAttribution: true }}
    >
      <Background variant={BackgroundVariant.Dots} gap={22} size={1} color="#cbd5e1" />
      <Controls showInteractive={false} />
      <FitOnChange count={nodes.length} />
    </ReactFlow>
  );
}

export function GenogramCanvas(props: Props) {
  return (
    <ReactFlowProvider>
      <Inner {...props} />
    </ReactFlowProvider>
  );
}
