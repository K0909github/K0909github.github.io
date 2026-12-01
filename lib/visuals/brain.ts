// ヒーロー：点群で作った 3D の脳。ドラッグで回転し、触れた場所から信号が広がる
import { CYAN, VIOLET, createLoop, fitCanvas, pauseWhenOffscreen, seededRandom } from './core';
import type { Lang } from '../messages';

type Vec3 = [number, number, number];

interface BrainPoint {
    x: number;
    y: number;
    z: number;
    part: 0 | 1 | 2;
}

interface Signal {
    index: number;
    generation: number;
    at: number;
}

// 世界モデル（V: 知覚・M: 予測・C: 行動）を脳の部位になぞらえたラベル
const BRAIN_LABELS: { anchor: Vec3; ja: [string, string]; en: [string, string] }[] = [
    { anchor: [0.3, 0.14, -0.9], ja: ['視覚野 ≈ V', '知覚を潜在表現へ'], en: ['Visual cortex ≈ V', 'perception → latent'] },
    { anchor: [0.28, 0.34, 0.86], ja: ['前頭前野 ≈ M', '世界モデルで未来を予測'], en: ['Prefrontal ≈ M', 'predict the future'] },
    { anchor: [0.32, 0.6, 0], ja: ['運動野 ≈ C', '行動を選ぶ'], en: ['Motor cortex ≈ C', 'choose actions'] },
];

function randomUnitVector(random: () => number): Vec3 {
    const u = random() * 2 - 1;
    const theta = random() * Math.PI * 2;
    const ring = Math.sqrt(1 - u * u);
    return [ring * Math.cos(theta), u, ring * Math.sin(theta)];
}

// x: 左右, y: 上下, z: 前(+)後(-)。part は 0: 大脳, 1: 小脳, 2: 脳幹
function buildBrainPoints(random: () => number, density: number): BrainPoint[] {
    const points: BrainPoint[] = [];
    const perHemisphere = Math.round(320 * density);
    [-1, 1].forEach(side => {
        let made = 0;
        while (made < perHemisphere) {
            const [nx, ny, nz] = randomUnitVector(random);
            // 反対側の半球に面する内側は間引き、左右の間の溝（大脳縦裂）に見せる
            if (nx * side < -0.6) {
                continue;
            }
            // 脳回のようなうねり
            const bump = 1 + 0.07 * Math.sin(nx * 11 + nz * 7) * Math.sin(ny * 9 + nz * 5);
            let y = ny * 0.66 * bump;
            // 底面は平らにする
            if (y < -0.3) {
                y = -0.3 + (y + 0.3) * 0.35;
            }
            points.push({ x: side * 0.44 + nx * 0.42 * bump, y, z: nz * bump, part: 0 });
            made++;
        }
    });

    // 小脳：後ろ下にある、横縞の入った塊
    for (let index = 0; index < Math.round(110 * density); index++) {
        const [nx, ny, nz] = randomUnitVector(random);
        points.push({ x: nx * 0.48, y: Math.round((-0.42 + ny * 0.2) * 28) / 28, z: -0.68 + nz * 0.28, part: 1 });
    }

    // 脳幹
    for (let index = 0; index < Math.round(40 * density); index++) {
        const t = random();
        const angle = random() * Math.PI * 2;
        points.push({ x: Math.cos(angle) * 0.1, y: -0.38 - t * 0.6, z: -0.3 - t * 0.12 + Math.sin(angle) * 0.1, part: 2 });
    }
    return points;
}

// 同じ部位の中で近い k 個の点どうしをつなぐ
function connectNearest(points: BrainPoint[], k: number) {
    const neighbors: number[][] = points.map(() => []);
    const edges: [number, number][] = [];
    const seen = new Set<number>();
    points.forEach((p, i) => {
        const nearest: [number, number][] = [];
        points.forEach((q, j) => {
            if (i === j || p.part !== q.part) {
                return;
            }
            const distance = (p.x - q.x) ** 2 + (p.y - q.y) ** 2 + (p.z - q.z) ** 2;
            if (nearest.length < k || distance < nearest[nearest.length - 1][0]) {
                nearest.push([distance, j]);
                nearest.sort((a, b) => a[0] - b[0]);
                nearest.length = Math.min(nearest.length, k);
            }
        });
        nearest.forEach(([, j]) => {
            const key = i < j ? i * 100000 + j : j * 100000 + i;
            if (!seen.has(key)) {
                seen.add(key);
                edges.push([i, j]);
                neighbors[i].push(j);
                neighbors[j].push(i);
            }
        });
    });
    return { neighbors, edges };
}

export function setupBrain(canvas: HTMLCanvasElement, options: { reduceMotion: boolean; getLang: () => Lang }): { cleanup: () => void; redraw: () => void } {
    const context = canvas.getContext('2d');
    if (!context) {
        return { cleanup: () => {}, redraw: () => {} };
    }
    const ctx = context;
    const points = buildBrainPoints(seededRandom(7), window.innerWidth < 640 ? 0.6 : 1);
    const { neighbors, edges } = connectNearest(points, 3);
    const count = points.length;
    const sx = new Float32Array(count);
    const sy = new Float32Array(count);
    const sz = new Float32Array(count);
    const activation = new Float32Array(count);
    let queue: Signal[] = [];
    let size = 0;
    let rotY = -0.9;
    let spin = 0;
    let tilt = 0;
    let tiltTarget = 0;
    let elapsed = 0;
    let lastHoverFire = 0;
    let nextSpontaneous = 0.4;
    const drag = { active: false, x: 0, moved: 0 };
    const view = { cosY: 1, sinY: 0, cosX: 1, sinX: 0, cx: 0, cy: 0, scale: 1 };

    function resize() {
        const rect = canvas.getBoundingClientRect();
        size = Math.min(rect.width, rect.height);
        fitCanvas(canvas, ctx, rect.width, rect.height);
    }

    function updateView() {
        const pitch = 0.2 + tilt;
        view.cosY = Math.cos(rotY);
        view.sinY = Math.sin(rotY);
        view.cosX = Math.cos(pitch);
        view.sinX = Math.sin(pitch);
        view.cx = size / 2;
        view.cy = size * 0.53;
        view.scale = size * 0.34;
    }

    // y 軸まわりに回し、少し上から見下ろすように x 軸まわりに傾けてから透視投影する
    function projectPoint(x0: number, y0: number, z0: number) {
        const x = x0 * view.cosY + z0 * view.sinY;
        const z1 = -x0 * view.sinY + z0 * view.cosY;
        const y = y0 * view.cosX - z1 * view.sinX;
        const z = y0 * view.sinX + z1 * view.cosX;
        const perspective = 3.2 / (3.2 - z);
        return { x: view.cx + x * view.scale * perspective, y: view.cy - y * view.scale * perspective, z };
    }

    function projectAll() {
        updateView();
        for (let i = 0; i < count; i++) {
            const projected = projectPoint(points[i].x, points[i].y, points[i].z);
            sx[i] = projected.x;
            sy[i] = projected.y;
            sz[i] = projected.z;
        }
    }

    function trigger(index: number, generation: number, delay: number) {
        if (queue.length < 1200) {
            queue.push({ index, generation, at: elapsed + delay });
        }
    }

    // 発火した点から隣へ少し遅れて信号を伝え、世代が進むほど伝わりにくくする
    function propagate() {
        const due: Signal[] = [];
        const waiting: Signal[] = [];
        queue.forEach(item => (item.at <= elapsed ? due : waiting).push(item));
        queue = waiting;
        due.forEach(item => {
            if (activation[item.index] > 0.3) {
                return;
            }
            activation[item.index] = 1;
            if (item.generation >= 8) {
                return;
            }
            neighbors[item.index].forEach(next => {
                if (Math.random() < 0.82 - item.generation * 0.07) {
                    trigger(next, item.generation + 1, 0.05 + Math.random() * 0.06);
                }
            });
        });
    }

    function nearestPoint(x: number, y: number, maxDistance: number) {
        let best = -1;
        let bestDistance = maxDistance * maxDistance;
        for (let i = 0; i < count; i++) {
            // 奥側の点には触れられないようにする
            if (sz[i] < -0.2) {
                continue;
            }
            const distance = (sx[i] - x) ** 2 + (sy[i] - y) ** 2;
            if (distance < bestDistance) {
                bestDistance = distance;
                best = i;
            }
        }
        return best;
    }

    function step(dt: number) {
        elapsed += dt;
        if (!drag.active) {
            // 横顔（脳らしい形）が見える向きではゆっくり、それ以外は少し速く回す
            const profile = Math.abs(Math.sin(rotY));
            rotY += (0.32 - 0.2 * profile + spin) * dt;
            spin *= Math.pow(0.04, dt);
        }
        tilt += (tiltTarget - tilt) * Math.min(1, dt * 4);
        for (let i = 0; i < count; i++) {
            activation[i] = Math.max(0, activation[i] - dt * 1.3);
        }
        propagate();
        // ときどき自発的に発火させ、信号が脳の中を伝わっていく様子を見せる
        nextSpontaneous -= dt;
        if (nextSpontaneous <= 0) {
            trigger(Math.floor(Math.random() * count), 1, 0);
            nextSpontaneous = 0.6 + Math.random() * 0.8;
        }
    }

    function drawLabels(dot: number) {
        const lang = options.getLang();
        const titleSize = Math.max(10, Math.round(size / 40));
        BRAIN_LABELS.forEach(label => {
            const anchor = projectPoint(label.anchor[0], label.anchor[1], label.anchor[2]);
            // 手前を向いているときだけ表示し、裏へ回り込むにつれて薄くする
            const alpha = Math.max(0, Math.min(1, (anchor.z + 0.1) * 2.5));
            if (alpha <= 0.02) {
                return;
            }
            const [title, sub] = label[lang];
            ctx.font = `600 ${titleSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
            const textWidth = Math.max(ctx.measureText(title).width, ctx.measureText(sub).width * 0.9);
            let direction = anchor.x >= size / 2 ? 1 : -1;
            const reach = size * 0.14 + 4 + textWidth;
            if (anchor.x + direction * reach > size - 4 || anchor.x + direction * reach < 4) {
                direction = -direction;
            }
            const elbowX = anchor.x + direction * size * 0.08;
            const elbowY = anchor.y - size * 0.07;
            const endX = elbowX + direction * size * 0.06;

            ctx.strokeStyle = `rgba(${CYAN}, ${(0.75 * alpha).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(anchor.x, anchor.y);
            ctx.lineTo(elbowX, elbowY);
            ctx.lineTo(endX, elbowY);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(anchor.x, anchor.y, dot * 2 + Math.sin(elapsed * 4) * dot * 0.8, 0, Math.PI * 2);
            ctx.stroke();

            ctx.textAlign = direction > 0 ? 'left' : 'right';
            ctx.textBaseline = 'middle';
            const textX = endX + direction * 4;
            ctx.fillStyle = `rgba(236, 254, 255, ${alpha.toFixed(3)})`;
            ctx.fillText(title, textX, elbowY - titleSize * 0.55);
            ctx.font = `${Math.round(titleSize * 0.9)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
            ctx.fillStyle = `rgba(196, 181, 253, ${(0.9 * alpha).toFixed(3)})`;
            ctx.fillText(sub, textX, elbowY + titleSize * 0.65);
        });
    }

    function draw() {
        ctx.clearRect(0, 0, size, size);
        const dot = Math.max(1.1, size / 320);

        // 辺は奥行きで 4 段階の濃さに分け、まとめて描いて負荷を抑える
        const bands: number[][] = [[], [], [], []];
        const firing: [number, number, number][] = [];
        edges.forEach(([a, b]) => {
            const glow = Math.min(activation[a], activation[b]);
            if (glow > 0.15) {
                firing.push([a, b, glow]);
                return;
            }
            const band = Math.max(0, Math.min(3, Math.floor(((sz[a] + sz[b]) / 2 + 1.1) / 0.6)));
            bands[band].push(a, b);
        });
        ctx.lineWidth = 0.7;
        bands.forEach((list, band) => {
            if (list.length === 0) {
                return;
            }
            ctx.strokeStyle = `rgba(${VIOLET}, ${0.05 + band * 0.07})`;
            ctx.beginPath();
            for (let i = 0; i < list.length; i += 2) {
                ctx.moveTo(sx[list[i]], sy[list[i]]);
                ctx.lineTo(sx[list[i + 1]], sy[list[i + 1]]);
            }
            ctx.stroke();
        });
        ctx.lineWidth = 1.3;
        firing.forEach(([a, b, glow]) => {
            ctx.strokeStyle = `rgba(${CYAN}, ${(glow * 0.9).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(sx[a], sy[a]);
            ctx.lineTo(sx[b], sy[b]);
            ctx.stroke();
        });

        for (let i = 0; i < count; i++) {
            const level = activation[i];
            if (level > 0.05) {
                ctx.fillStyle = `rgba(${CYAN}, ${(level * 0.25).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(sx[i], sy[i], dot * (2 + level * 4), 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = `rgba(236, 254, 255, ${(0.4 + level * 0.6).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(sx[i], sy[i], dot * (1 + level), 0, Math.PI * 2);
                ctx.fill();
            } else {
                const depth = Math.max(0, Math.min(1, (sz[i] + 1.1) / 2.2));
                ctx.fillStyle = `rgba(${VIOLET}, ${(0.15 + depth * 0.65).toFixed(3)})`;
                ctx.fillRect(sx[i] - dot * 0.8, sy[i] - dot * 0.8, dot * 1.6, dot * 1.6);
            }
        }

        drawLabels(dot);
    }

    function render() {
        projectAll();
        draw();
    }

    resize();
    const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(() => {
        resize();
        render();
    }) : null;
    resizeObserver?.observe(canvas);

    if (options.reduceMotion) {
        render();
        return {
            cleanup: () => resizeObserver?.disconnect(),
            redraw: render,
        };
    }

    function onPointerDown(event: PointerEvent) {
        drag.active = true;
        drag.x = event.clientX;
        drag.moved = 0;
        canvas.setPointerCapture(event.pointerId);
        canvas.classList.add('is-dragging');
    }

    function onPointerMove(event: PointerEvent) {
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        if (drag.active) {
            const dx = event.clientX - drag.x;
            drag.x = event.clientX;
            drag.moved += Math.abs(dx);
            rotY += dx * 0.01;
            spin = dx * 0.08;
            return;
        }
        if (event.pointerType === 'mouse') {
            tiltTarget = (y / rect.height - 0.5) * 0.5;
            if (elapsed - lastHoverFire > 0.12) {
                const index = nearestPoint(x, y, 26);
                if (index >= 0) {
                    trigger(index, 0, 0);
                    lastHoverFire = elapsed;
                }
            }
        }
    }

    function onPointerUp(event: PointerEvent) {
        if (!drag.active) {
            return;
        }
        drag.active = false;
        canvas.classList.remove('is-dragging');
        // ほとんど動かさずに離したらクリックとみなし、その場所から強く信号を広げる
        if (drag.moved < 6) {
            const rect = canvas.getBoundingClientRect();
            const index = nearestPoint(event.clientX - rect.left, event.clientY - rect.top, 60);
            const origin = index >= 0 ? index : Math.floor(Math.random() * count);
            trigger(origin, 0, 0);
            neighbors[origin].forEach(next => trigger(next, 0, 0.03));
        }
    }

    function onPointerCancel() {
        drag.active = false;
        canvas.classList.remove('is-dragging');
    }

    function onPointerLeave() {
        tiltTarget = 0;
    }

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);
    canvas.addEventListener('pointerleave', onPointerLeave);

    const loop = createLoop(dt => {
        step(dt);
        render();
    }, 60);
    const stopObserving = pauseWhenOffscreen(canvas, loop);
    loop.start();

    return {
        cleanup: () => {
            loop.stop();
            stopObserving();
            resizeObserver?.disconnect();
            canvas.removeEventListener('pointerdown', onPointerDown);
            canvas.removeEventListener('pointermove', onPointerMove);
            canvas.removeEventListener('pointerup', onPointerUp);
            canvas.removeEventListener('pointercancel', onPointerCancel);
            canvas.removeEventListener('pointerleave', onPointerLeave);
        },
        redraw: render,
    };
}
