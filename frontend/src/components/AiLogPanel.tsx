import { useEffect, useRef } from "react";

interface Props {
  logs: string[];
  isGenerating: boolean;
}

// AI解析の進捗ログ（SSE の status メッセージ）を表示する。
export function AiLogPanel({ logs, isGenerating }: Props) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs.length]);

  return (
    <div className="log-panel">
      <div className="log-header">
        <span className="log-dot" data-active={isGenerating} />
        AI 解析ログ
      </div>
      <div className="log-body">
        {logs.length === 0 && (
          <p className="log-empty">「AI生成」を押すと解析が始まります。</p>
        )}
        {logs.map((line, i) => (
          <div key={i} className="log-line">
            <span className="log-index">{String(i + 1).padStart(2, "0")}</span>
            <span>{line}</span>
          </div>
        ))}
        {isGenerating && (
          <div className="log-line log-typing">
            <span className="log-index">··</span>
            <span className="log-cursor">推論中</span>
          </div>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
