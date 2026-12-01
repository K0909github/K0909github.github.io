// 見出しを暗号文のような文字列から本来のテキストへ復号していく演出
const SCRAMBLE_WIDE = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ';
const SCRAMBLE_NARROW = '01<>/=+*#%$&ABCDEFGHJKXYZ';

function randomGlyphLike(char: string): string {
    // 全角は全角、半角は半角で置き換えて、演出中の文字幅のガタつきを抑える
    const pool = char.charCodeAt(0) > 0xff ? SCRAMBLE_WIDE : SCRAMBLE_NARROW;
    return pool.charAt(Math.floor(Math.random() * pool.length));
}

// el の表示を finalText へ向けて復号する。戻り値を呼ぶと途中で止めて finalText に戻す
export function scrambleText(el: HTMLElement, finalText: string, duration = 900): () => void {
    const chars = Array.from(finalText);
    const start = performance.now();
    let lastDraw = 0;
    let frameId = 0;
    let cancelled = false;

    function frame(now: number) {
        if (cancelled) {
            return;
        }
        const progress = Math.min((now - start) / duration, 1);
        if (progress < 1 && now - lastDraw < 40) {
            frameId = requestAnimationFrame(frame);
            return;
        }
        lastDraw = now;
        const revealed = Math.floor(progress * chars.length);
        el.textContent = chars.map((char, index) => (index < revealed || char.trim() === '' ? char : randomGlyphLike(char))).join('');
        if (progress < 1) {
            frameId = requestAnimationFrame(frame);
        } else {
            el.textContent = finalText;
        }
    }

    frameId = requestAnimationFrame(frame);
    return () => {
        cancelled = true;
        cancelAnimationFrame(frameId);
        el.textContent = finalText;
    };
}
