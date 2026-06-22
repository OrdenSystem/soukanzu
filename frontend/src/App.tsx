import { useCallback, useMemo, useRef, useState } from "react";
import { GenogramCanvas } from "./components/GenogramCanvas";
import { AiLogPanel } from "./components/AiLogPanel";
import { startGeneration, type GenerateHandle } from "./lib/api";
import { computeGenogramLayout } from "./lib/layout";
import type { Person, Relationship } from "./types";

type Status = "idle" | "generating" | "done" | "error";

export default function App() {
  const [people, setPeople] = useState<Person[]>([]);
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const handleRef = useRef<GenerateHandle | null>(null);

  const { nodes, edges } = useMemo(
    () => computeGenogramLayout(people, relationships),
    [people, relationships],
  );

  const reset = useCallback(() => {
    handleRef.current?.close();
    setPeople([]);
    setRelationships([]);
    setLogs([]);
    setStatus("idle");
  }, []);

  const generate = useCallback(() => {
    // 既存をクリアしてから開始
    handleRef.current?.close();
    setPeople([]);
    setRelationships([]);
    setLogs([]);
    setStatus("generating");

    handleRef.current = startGeneration(
      (event) => {
        switch (event.type) {
          case "status":
            setLogs((prev) => [...prev, event.message]);
            break;
          case "node":
            setPeople((prev) =>
              prev.some((p) => p.id === event.person.id)
                ? prev
                : [...prev, event.person],
            );
            break;
          case "edge":
            setRelationships((prev) =>
              prev.some((r) => r.id === event.relationship.id)
                ? prev
                : [...prev, event.relationship],
            );
            break;
          case "done":
            setStatus("done");
            break;
        }
      },
      () => setStatus("error"),
    );
  }, []);

  const isGenerating = status === "generating";

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden />
          <div>
            <h1>家系相関図ジェネレーター</h1>
            <p className="subtitle">
              面談記録 → AI解析（LLM）→ ジェノグラム生成 ／ モック版
            </p>
          </div>
        </div>
        <div className="actions">
          <button
            className="btn btn-primary"
            onClick={generate}
            disabled={isGenerating}
          >
            {isGenerating ? "生成中…" : "AI生成"}
          </button>
          <button
            className="btn btn-ghost"
            onClick={reset}
            disabled={isGenerating || people.length === 0}
          >
            クリア
          </button>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <AiLogPanel logs={logs} isGenerating={isGenerating} />
          <Legend />
          {status === "error" && (
            <p className="error-note">
              生成に失敗しました。バックエンド（FastAPI）が起動しているか確認してください。
            </p>
          )}
        </aside>
        <main className="canvas-wrap">
          {people.length === 0 ? (
            <div className="empty-canvas">
              <p className="empty-title">ジェノグラム未生成</p>
              <p className="empty-desc">
                右上の「AI生成」ボタンを押すと、人物と関係性が段階的に描画されます。
              </p>
            </div>
          ) : (
            <GenogramCanvas nodes={nodes} edges={edges} />
          )}
        </main>
      </div>
    </div>
  );
}

function Legend() {
  return (
    <div className="legend">
      <div className="legend-title">凡例</div>
      <ul>
        <li>
          <span className="lg-shape lg-square" /> 男性
        </li>
        <li>
          <span className="lg-shape lg-circle" /> 女性
        </li>
        <li>
          <span className="lg-shape lg-square lg-proband" /> 本人（二重枠）
        </li>
        <li>
          <span className="lg-shape lg-square lg-deceased" /> 死別（×）
        </li>
      </ul>
    </div>
  );
}
