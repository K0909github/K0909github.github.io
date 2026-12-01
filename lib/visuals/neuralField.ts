// 背景：漂うニューロンが信号を伝え合う。カーソルを電極に見立てて近くを発火させる
import { CYAN, VIOLET, createLoop, fitCanvas } from './core';
import { pointer } from '../pointer';

interface NeuralNode {
    x: number;
    y: number;
    vx: number;
    vy: number;
    energy: number;
    refractory: number;
}

interface Pulse {
    from: NeuralNode;
    to: NeuralNode;
    t: number;
    depth: number;
}

const LINK = 140;

export function setupNeuralField(canvas: HTMLCanvasElement, options: { reduceMotion: boolean; finePointer: boolean }): () => void {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        return () => {};
    }
    const nodes: NeuralNode[] = [];
    const pulses: Pulse[] = [];
    let width = 0;
    let height = 0;

    function makeNode(): NeuralNode {
        return {
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 16,
            vy: (Math.random() - 0.5) * 16,
            energy: 0,
            refractory: 0,
        };
    }

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        fitCanvas(canvas, ctx!, width, height);
        // 画面の広さに合わせてニューロン数を決める（スマホは少なめ）
        const target = Math.round(Math.min(Math.max((width * height) / 15000, 34), 110));
        while (nodes.length < target) {
            nodes.push(makeNode());
        }
        nodes.length = target;
        pulses.length = 0;
    }

    function fire(node: NeuralNode, depth: number) {
        if (node.refractory > 0) {
            return;
        }
        node.energy = 1;
        node.refractory = 0.9;
        if (depth > 4 || pulses.length > 240) {
            return;
        }
        nodes.forEach(other => {
            if (other !== node && Math.hypot(other.x - node.x, other.y - node.y) < LINK && Math.random() < 0.6) {
                pulses.push({ from: node, to: other, t: 0, depth: depth + 1 });
            }
        });
    }

    function stimulate(x: number, y: number, radius: number) {
        nodes.forEach(node => {
            if (Math.hypot(node.x - x, node.y - y) < radius) {
                fire(node, 0);
            }
        });
    }

    function step(dt: number) {
        nodes.forEach(node => {
            node.x += node.vx * dt;
            node.y += node.vy * dt;
            if (node.x < -20) {
                node.x = width + 20;
            } else if (node.x > width + 20) {
                node.x = -20;
            }
            if (node.y < -20) {
                node.y = height + 20;
            } else if (node.y > height + 20) {
                node.y = -20;
            }
            node.energy = Math.max(0, node.energy - dt * 1.5);
            node.refractory = Math.max(0, node.refractory - dt);
        });

        for (let index = pulses.length - 1; index >= 0; index--) {
            const pulse = pulses[index];
            pulse.t += dt * 2.4;
            if (pulse.t >= 1) {
                pulses.splice(index, 1);
                if (Math.random() < 0.5) {
                    fire(pulse.to, pulse.depth);
                }
            }
        }

        if (Math.random() < dt * 0.7) {
            fire(nodes[Math.floor(Math.random() * nodes.length)], 0);
        }
        if (pointer.active && Math.random() < dt * 2.5) {
            stimulate(pointer.x, pointer.y, 80);
        }
    }

    function draw() {
        const c = ctx!;
        c.clearRect(0, 0, width, height);
        c.lineWidth = 1;
        for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];
            for (let j = i + 1; j < nodes.length; j++) {
                const b = nodes[j];
                const distance = Math.hypot(a.x - b.x, a.y - b.y);
                if (distance >= LINK) {
                    continue;
                }
                const closeness = 1 - distance / LINK;
                const glow = Math.max(a.energy, b.energy);
                c.strokeStyle = `rgba(${VIOLET}, ${(closeness * (0.16 + glow * 0.5)).toFixed(3)})`;
                c.beginPath();
                c.moveTo(a.x, a.y);
                c.lineTo(b.x, b.y);
                c.stroke();
            }
        }

        if (pointer.active && options.finePointer) {
            nodes.forEach(node => {
                const distance = Math.hypot(node.x - pointer.x, node.y - pointer.y);
                if (distance < 170) {
                    c.strokeStyle = `rgba(${CYAN}, ${((1 - distance / 170) * 0.45).toFixed(3)})`;
                    c.beginPath();
                    c.moveTo(node.x, node.y);
                    c.lineTo(pointer.x, pointer.y);
                    c.stroke();
                }
            });
        }

        c.fillStyle = `rgba(${CYAN}, 0.95)`;
        pulses.forEach(pulse => {
            c.beginPath();
            c.arc(pulse.from.x + (pulse.to.x - pulse.from.x) * pulse.t, pulse.from.y + (pulse.to.y - pulse.from.y) * pulse.t, 1.8, 0, Math.PI * 2);
            c.fill();
        });

        nodes.forEach(node => {
            if (node.energy > 0.05) {
                c.fillStyle = `rgba(${CYAN}, ${(node.energy * 0.22).toFixed(3)})`;
                c.beginPath();
                c.arc(node.x, node.y, 3 + node.energy * 7, 0, Math.PI * 2);
                c.fill();
                c.fillStyle = `rgba(236, 254, 255, ${(0.5 + node.energy * 0.5).toFixed(3)})`;
            } else {
                c.fillStyle = `rgba(${VIOLET}, 0.7)`;
            }
            c.beginPath();
            c.arc(node.x, node.y, 1.5 + node.energy * 1.5, 0, Math.PI * 2);
            c.fill();
        });
    }

    function onResize() {
        resize();
        if (options.reduceMotion) {
            draw();
        }
    }

    // クリックした場所のニューロンをまとめて発火させる（キーボードによる click は座標がないので除く）
    function onClick(event: MouseEvent) {
        if (event.detail !== 0) {
            stimulate(event.clientX, event.clientY, 190);
        }
    }

    resize();
    window.addEventListener('resize', onResize);
    window.addEventListener('click', onClick);

    if (options.reduceMotion) {
        draw();
        return () => {
            window.removeEventListener('resize', onResize);
            window.removeEventListener('click', onClick);
        };
    }

    const loop = createLoop(dt => {
        step(dt);
        draw();
    }, 30);
    loop.start();
    return () => {
        loop.stop();
        window.removeEventListener('resize', onResize);
        window.removeEventListener('click', onClick);
    };
}
