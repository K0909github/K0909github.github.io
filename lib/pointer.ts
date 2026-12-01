// カーソル位置は背景のニューラルネットワーク・3D の脳・グローで共有する
export const pointer = { x: 0, y: 0, active: false };

let tracking = false;

export function trackPointer(): void {
    if (tracking || typeof window === 'undefined') {
        return;
    }
    tracking = true;
    window.addEventListener('pointermove', event => {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.active = true;
    }, { passive: true });
    window.addEventListener('pointerup', event => {
        if (event.pointerType !== 'mouse') {
            pointer.active = false;
        }
    });
    window.addEventListener('pointercancel', () => {
        pointer.active = false;
    });
    document.documentElement.addEventListener('mouseleave', () => {
        pointer.active = false;
    });
}
