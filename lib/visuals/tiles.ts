// 研究テーマのタイル：脳波・世界モデル・量子ビット・AI エージェント・フルダイブ
import { CYAN, VIOLET, createLoop, fitCanvas, pauseWhenOffscreen } from './core';

export type TileKind = 'brain' | 'world' | 'quantum' | 'agent' | 'dive';

interface TileState {
    t: number;
    dt: number;
    hover: number;
    hoverTarget: number;
    wasHovered?: boolean;
    collapse?: number;
    outcome?: number;
    orbit?: number;
    travel?: number;
}

type Painter = (ctx: CanvasRenderingContext2D, w: number, h: number, s: TileState) => void;

function paintEeg(ctx: CanvasRenderingContext2D, w: number, h: number, s: TileState) {
    ctx.clearRect(0, 0, w, h);
    const channels = 6;
    const gap = (h * 0.8) / channels;
    ctx.lineWidth = 1.2;
    for (let channel = 0; channel < channels; channel++) {
        const base = h * 0.08 + gap * (channel + 0.5);
        const amplitude = gap * (0.28 + s.hover * 0.3);
        ctx.strokeStyle = channel % 2 ? `rgba(${VIOLET}, 0.8)` : `rgba(${CYAN}, 0.75)`;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 3) {
            const phase = x * 0.045 - s.t * 2.2;
            let value = Math.sin(phase * 1.7 + channel * 1.3) * 0.5 + Math.sin(phase * 4.3 + channel * 2.1) * 0.3 + Math.sin(phase * 9.7 + channel) * 0.15;
            // ホバー中は鋭いスパイクを混ぜ、刺激に反応しているように見せる
            if (s.hover > 0.01) {
                value += s.hover * Math.pow(Math.max(0, Math.sin(phase * 0.9 + channel * 0.7)), 18) * 2.2;
            }
            if (x === 0) {
                ctx.moveTo(x, base - value * amplitude);
            } else {
                ctx.lineTo(x, base - value * amplitude);
            }
        }
        ctx.stroke();
    }
}

function paintWorldModel(ctx: CanvasRenderingContext2D, w: number, h: number, s: TileState) {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = `rgba(${VIOLET}, 0.12)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 10; x < w; x += 20) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
    }
    for (let y = 10; y < h; y += 20) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
    }
    ctx.stroke();

    const path = (t: number) => ({ x: w * (0.5 + 0.36 * Math.sin(t * 0.9)), y: h * (0.4 + 0.24 * Math.sin(t * 1.4 + 1)) });
    const now = s.t * 0.8;

    // 実際にたどった軌跡
    ctx.strokeStyle = `rgba(${VIOLET}, 0.75)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k <= 35; k++) {
        const point = path(now - 1.4 + k * 0.04);
        if (k === 0) {
            ctx.moveTo(point.x, point.y);
        } else {
            ctx.lineTo(point.x, point.y);
        }
    }
    ctx.stroke();

    // 世界モデルが想像する未来。ホバーすると複数の可能性（ロールアウト）に枝分かれする
    const rollouts = 1 + Math.round(s.hover * 4);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    for (let r = 0; r < rollouts; r++) {
        ctx.strokeStyle = `rgba(${CYAN}, ${r === 0 ? 0.9 : 0.45})`;
        ctx.beginPath();
        for (let k = 0; k <= 30; k++) {
            const ahead = k * 0.04;
            const point = path(now + ahead);
            const drift = r === 0 ? 0 : ahead * ahead * 40;
            const x = point.x + Math.sin(r * 2.1 + ahead * 3) * drift;
            const y = point.y + Math.cos(r * 1.7 + ahead * 2) * drift;
            if (k === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();
    }
    ctx.setLineDash([]);

    // 先の予測ほど不確かになる
    for (let k = 1; k <= 3; k++) {
        const point = path(now + k * 0.4);
        ctx.strokeStyle = `rgba(${CYAN}, ${0.4 - k * 0.09})`;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 3 + k * 5, 0, Math.PI * 2);
        ctx.stroke();
    }

    const agent = path(now);
    ctx.fillStyle = `rgba(${VIOLET}, 0.35)`;
    ctx.beginPath();
    ctx.arc(agent.x, agent.y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ede9fe';
    ctx.beginPath();
    ctx.arc(agent.x, agent.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
}

function paintQubit(ctx: CanvasRenderingContext2D, w: number, h: number, s: TileState) {
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const cy = h * 0.4;
    const r = Math.min(w, h) * 0.28;

    ctx.strokeStyle = `rgba(${VIOLET}, 0.55)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.3, r, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = `rgba(${CYAN}, 0.9)`;
    ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('|0⟩', cx, cy - r - 6);
    ctx.fillText('|1⟩', cx, cy + r + 14);

    // ホバーした瞬間に「観測」し、状態が |0⟩ か |1⟩ に収縮してから元の歳差運動に戻る
    if (s.hoverTarget > 0 && !s.wasHovered) {
        s.collapse = 1;
        s.outcome = Math.random() < 0.5 ? 0 : 1;
    }
    s.wasHovered = s.hoverTarget > 0;
    s.collapse = Math.max(0, (s.collapse ?? 0) - s.dt / 1.4);

    let theta = 1.2 + Math.sin(s.t * 0.7) * 0.6;
    const phi = s.t * 1.5;
    const snap = Math.min(1, s.collapse * 3);
    theta += ((s.outcome ? Math.PI : 0) - theta) * snap;

    const tipX = cx + r * Math.sin(theta) * Math.cos(phi);
    const tipY = cy - r * Math.cos(theta) + r * 0.3 * Math.sin(theta) * Math.sin(phi);
    ctx.strokeStyle = `rgba(${CYAN}, 0.95)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.fillStyle = `rgba(${CYAN}, 0.3)`;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 8 + snap * 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ecfeff';
    ctx.beginPath();
    ctx.arc(tipX, tipY, 3.5, 0, Math.PI * 2);
    ctx.fill();
}

// 中央の人と、周りを回る AI エージェントが双方向にメッセージをやり取りする（人と AI の協働）
function paintAgents(ctx: CanvasRenderingContext2D, w: number, h: number, s: TileState) {
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const cy = h * 0.4;
    const radiusX = Math.min(w * 0.36, h * 0.62);
    const radiusY = h * 0.26;
    const agentCount = 5;
    s.orbit = (s.orbit ?? 0) + s.dt * (0.3 + s.hover * 0.5);

    const agents: { x: number; y: number }[] = [];
    for (let index = 0; index < agentCount; index++) {
        const angle = s.orbit + (index / agentCount) * Math.PI * 2;
        agents.push({ x: cx + Math.cos(angle) * radiusX, y: cy + Math.sin(angle) * radiusY });
    }

    ctx.lineWidth = 1;
    ctx.strokeStyle = `rgba(${VIOLET}, 0.35)`;
    ctx.beginPath();
    agents.forEach(agent => {
        ctx.moveTo(cx, cy);
        ctx.lineTo(agent.x, agent.y);
    });
    ctx.stroke();

    // ホバー中はエージェントどうしもつながり、協調して動く
    if (s.hover > 0.05) {
        ctx.strokeStyle = `rgba(${CYAN}, ${(0.4 * s.hover).toFixed(3)})`;
        ctx.beginPath();
        agents.forEach((agent, index) => {
            const next = agents[(index + 1) % agentCount];
            ctx.moveTo(agent.x, agent.y);
            ctx.lineTo(next.x, next.y);
        });
        ctx.stroke();
    }

    // 人 → AI（紫）と AI → 人（水色）のメッセージが行き交う
    const flow = s.t * (0.7 + s.hover * 0.9);
    agents.forEach((agent, index) => {
        const outbound = (flow + index * 0.37) % 1;
        const inbound = (flow + index * 0.37 + 0.5) % 1;
        ctx.fillStyle = `rgba(${VIOLET}, 0.95)`;
        ctx.beginPath();
        ctx.arc(cx + (agent.x - cx) * outbound, cy + (agent.y - cy) * outbound, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${CYAN}, 0.95)`;
        ctx.beginPath();
        ctx.arc(agent.x + (cx - agent.x) * inbound, agent.y + (cy - agent.y) * inbound, 2, 0, Math.PI * 2);
        ctx.fill();
    });

    // AI エージェントは四角いチップ、人は丸い頭と肩のシルエットで描き分ける
    agents.forEach(agent => {
        ctx.fillStyle = `rgba(${CYAN}, 0.18)`;
        ctx.fillRect(agent.x - 8, agent.y - 8, 16, 16);
        ctx.strokeStyle = `rgba(${CYAN}, 0.9)`;
        ctx.strokeRect(agent.x - 6, agent.y - 6, 12, 12);
        ctx.fillStyle = '#ecfeff';
        ctx.fillRect(agent.x - 1.5, agent.y - 1.5, 3, 3);
    });

    ctx.strokeStyle = `rgba(${VIOLET}, 0.6)`;
    ctx.beginPath();
    ctx.arc(cx, cy, 13 + Math.sin(s.t * 2) * 1.5 + s.hover * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ede9fe';
    ctx.beginPath();
    ctx.arc(cx, cy - 3.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + 6.5, 6, Math.PI, Math.PI * 2);
    ctx.fill();
}

// 地平線のポータルへ向かってグリッドの上を進んでいく（脳と仮想世界をつなぐフルダイブ）
function paintDive(ctx: CanvasRenderingContext2D, w: number, h: number, s: TileState) {
    ctx.clearRect(0, 0, w, h);
    const horizon = h * 0.46;
    const vx = w / 2;
    s.travel = (s.travel ?? 0) + s.dt * (0.35 + s.hover * 1.4);

    for (let index = 0; index < 30; index++) {
        const x = (Math.sin(index * 91.7) * 0.5 + 0.5) * w;
        const y = (Math.sin(index * 37.3) * 0.5 + 0.5) * horizon * 0.9;
        ctx.fillStyle = `rgba(236, 254, 255, ${(0.25 + 0.3 * Math.sin(s.t * 2 + index)).toFixed(3)})`;
        ctx.fillRect(x, y, 1.3, 1.3);
    }

    // 地平線に開くポータル（脳と仮想世界をつなぐ入口）
    const radius = h * 0.2 * (1 + Math.sin(s.t * 2) * 0.06 + s.hover * 0.15);
    const glow = ctx.createRadialGradient(vx, horizon, 0, vx, horizon, radius * 1.6);
    glow.addColorStop(0, `rgba(${CYAN}, 0.45)`);
    glow.addColorStop(1, `rgba(${CYAN}, 0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = `rgba(${CYAN}, 0.85)`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(vx, horizon, radius, 0, Math.PI * 2);
    ctx.stroke();

    // 手前へ流れてくる床のグリッド
    ctx.strokeStyle = `rgba(${VIOLET}, 0.55)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let index = -8; index <= 8; index++) {
        ctx.moveTo(vx, horizon);
        ctx.lineTo(vx + index * w * 0.16, h);
    }
    const rows = 9;
    for (let index = 0; index < rows; index++) {
        const depth = (index + (s.travel % 1)) / rows;
        const y = horizon + (h - horizon) * depth * depth;
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
    }
    ctx.stroke();

    // ホバー中はポータルへ吸い込まれるようなワープ線
    if (s.hover > 0.05) {
        ctx.strokeStyle = `rgba(${CYAN}, ${(0.55 * s.hover).toFixed(3)})`;
        ctx.beginPath();
        for (let index = 0; index < 24; index++) {
            const angle = (index / 24) * Math.PI * 2 + index;
            const near = ((s.t * 1.5 + index * 0.13) % 1) * w * 0.6;
            const far = near + w * 0.08 * s.hover;
            ctx.moveTo(vx + Math.cos(angle) * near, horizon + Math.sin(angle) * near * 0.7);
            ctx.lineTo(vx + Math.cos(angle) * far, horizon + Math.sin(angle) * far * 0.7);
        }
        ctx.stroke();
    }
}

const PAINTERS: Record<TileKind, Painter> = {
    brain: paintEeg,
    world: paintWorldModel,
    quantum: paintQubit,
    agent: paintAgents,
    dive: paintDive,
};

// tile はホバー判定に使う要素、canvas はその中に敷く描画面
export function setupTile(tile: HTMLElement, canvas: HTMLCanvasElement, kind: TileKind, options: { reduceMotion: boolean }): () => void {
    const context = canvas.getContext('2d');
    if (!context) {
        return () => {};
    }
    const ctx = context;
    const paint = PAINTERS[kind];
    const state: TileState = { t: 0, dt: 0, hover: 0, hoverTarget: 0 };
    let width = 0;
    let height = 0;

    function resize() {
        const rect = canvas.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        fitCanvas(canvas, ctx, width, height);
    }

    function render() {
        paint(ctx, width, height, state);
    }

    const hoverOn = () => {
        state.hoverTarget = 1;
    };
    const hoverOff = () => {
        state.hoverTarget = 0;
    };
    tile.addEventListener('pointerenter', hoverOn);
    tile.addEventListener('pointerleave', hoverOff);
    tile.addEventListener('focus', hoverOn);
    tile.addEventListener('blur', hoverOff);

    resize();
    const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(() => {
        resize();
        render();
    }) : null;
    resizeObserver?.observe(canvas);

    const detach = () => {
        tile.removeEventListener('pointerenter', hoverOn);
        tile.removeEventListener('pointerleave', hoverOff);
        tile.removeEventListener('focus', hoverOn);
        tile.removeEventListener('blur', hoverOff);
        resizeObserver?.disconnect();
    };

    if (options.reduceMotion) {
        render();
        return detach;
    }
    const loop = createLoop(dt => {
        state.dt = dt;
        state.hover += (state.hoverTarget - state.hover) * Math.min(1, dt * 6);
        state.t += dt;
        render();
    }, 30);
    const stopObserving = pauseWhenOffscreen(tile, loop);
    loop.start();
    return () => {
        loop.stop();
        stopObserving();
        detach();
    };
}
