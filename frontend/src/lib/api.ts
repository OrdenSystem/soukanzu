// AI生成 API（SSE）クライアント。
//
// EventSource は同一オリジン /api/generate に接続する（Vite が FastAPI へプロキシ）。
// 受信した各イベントを onEvent コールバックで通知する。

import type { GenerateEvent } from "../types";

export interface GenerateHandle {
  /** ストリームを中断する。 */
  close: () => void;
}

export function startGeneration(
  onEvent: (event: GenerateEvent) => void,
  onError: (error: Event) => void,
): GenerateHandle {
  const source = new EventSource("/api/generate");

  source.onmessage = (e: MessageEvent<string>) => {
    let parsed: GenerateEvent;
    try {
      parsed = JSON.parse(e.data) as GenerateEvent;
    } catch {
      // 不正なペイロードは無視（境界での入力検証）。
      return;
    }
    onEvent(parsed);
    if (parsed.type === "done") {
      source.close();
    }
  };

  source.onerror = (e) => {
    // done で正常クローズした後にも error が飛ぶブラウザがあるため、
    // 接続が閉じている場合はエラー扱いしない。
    if (source.readyState === EventSource.CLOSED) return;
    onError(e);
    source.close();
  };

  return { close: () => source.close() };
}
