// Canvas 演出の共通部品：高解像度対応・シード付き乱数・画面外で止まる描画ループ
export const VIOLET = '167, 139, 250';
export const CYAN = '103, 232, 249';

export function fitCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

// 脳の形を毎回同じにするための、シード付きの乱数
export function seededRandom(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export interface Loop {
    start(): void;
    setOnScreen(value: boolean): void;
    stop(): void;
}

// draw(dt, time) を fps 上限付きで呼ぶループ。背面タブや画面外では止めて電池を食わないようにする
export function createLoop(draw: (dt: number, time: number) => void, fps = 60): Loop {
    const interval = 1000 / fps;
    let rafId: number | null = null;
    let last = 0;
    let started = false;
    let onScreen = true;

    function frame(now: number) {
        rafId = requestAnimationFrame(frame);
        if (last && now - last < interval - 2) {
            return;
        }
        const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / fps;
        last = now;
        draw(dt, now / 1000);
    }

    function sync() {
        const shouldRun = started && onScreen && !document.hidden;
        if (shouldRun && rafId === null) {
            last = 0;
            rafId = requestAnimationFrame(frame);
        } else if (!shouldRun && rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    document.addEventListener('visibilitychange', sync);
    return {
        start() {
            started = true;
            sync();
        },
        setOnScreen(value: boolean) {
            onScreen = value;
            sync();
        },
        stop() {
            started = false;
            sync();
            document.removeEventListener('visibilitychange', sync);
        },
    };
}

// 要素が画面に入っているときだけループを回す。戻り値で監視を解除する
export function pauseWhenOffscreen(element: Element, loop: Loop): () => void {
    if (!('IntersectionObserver' in window)) {
        return () => {};
    }
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => loop.setOnScreen(entry.isIntersecting));
    }, { rootMargin: '80px' });
    observer.observe(element);
    return () => observer.disconnect();
}
