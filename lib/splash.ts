// 起動演出の裏で他の演出が終わってしまわないよう、起動演出が消え始めるまで待たせる
let done = false;
const callbacks = new Set<() => void>();

export function whenSplashDone(callback: () => void): () => void {
    if (done) {
        callback();
        return () => {};
    }
    callbacks.add(callback);
    return () => {
        callbacks.delete(callback);
    };
}

export function markSplashDone(): void {
    if (done) {
        return;
    }
    done = true;
    callbacks.forEach(callback => callback());
    callbacks.clear();
}
