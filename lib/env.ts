// ブラウザの設定に応じて演出を切り替えるための判定（サーバー側では常に false）
export function prefersReducedMotion(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// タッチ端末ではホバー前提の演出（カードの傾き・カーソルのグロー）を出さない
export function hasFinePointer(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}
