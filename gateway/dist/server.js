"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ws_1 = __importDefault(require("ws"));
const crypto_1 = __importDefault(require("crypto"));
const proximity_1 = require("./handler/proximity");
const wss = new ws_1.default.Server({ port: 8080 });
const players = new Map();
const connections = new Map();
wss.on("connection", (ws) => {
    const userId = crypto_1.default.randomUUID();
    connections.set(ws, userId);
    players.set(userId, {
        id: userId,
        x: Math.random() * 800 + 50,
        y: Math.random() * 600 + 50,
        input: { left: false, right: false, up: false, down: false },
        ws,
    });
    ws.send(JSON.stringify({
        type: "WELCOME",
        userId,
    }));
    ws.on("message", (msg) => {
        const data = JSON.parse(msg.toString());
        const id = connections.get(ws);
        if (!id)
            return;
        const player = players.get(id);
        if (!player)
            return;
        if (data.type === "INPUT") {
            player.input = data;
        }
        if (data.type === "SIGNAL") {
            const target = players.get(data.to);
            if (!target)
                return;
            target.ws.send(JSON.stringify({
                type: "SIGNAL",
                from: id,
                signal: data.signal,
            }));
        }
    });
    ws.on("close", () => {
        const id = connections.get(ws);
        if (id) {
            players.delete(id);
            connections.delete(ws);
        }
    });
});
// 🔥 GAME LOOP (FIXED)
setInterval(() => {
    // ✅ 1. APPLY MOVEMENT
    players.forEach((p) => {
        if (p.input.left)
            p.x -= 3;
        if (p.input.right)
            p.x += 3;
        if (p.input.up)
            p.y -= 3;
        if (p.input.down)
            p.y += 3;
    });
    // ✅ 2. COLLISION (VERY IMPORTANT)
    const arr = Array.from(players.values());
    for (let i = 0; i < arr.length; i++) {
        for (let j = i + 1; j < arr.length; j++) {
            const p1 = arr[i];
            const p2 = arr[j];
            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            let dist = Math.sqrt(dx * dx + dy * dy);
            if (dist === 0)
                dist = 0.1;
            const minDist = 50;
            if (dist < minDist) {
                const overlap = minDist - dist;
                const nx = dx / dist;
                const ny = dy / dist;
                // 🔥 push both
                p1.x += nx * overlap * 0.5;
                p1.y += ny * overlap * 0.5;
                p2.x -= nx * overlap * 0.5;
                p2.y -= ny * overlap * 0.5;
            }
        }
    }
    // ✅ 3. PROXIMITY (AFTER COLLISION)
    players.forEach((p) => {
        (0, proximity_1.checkProximity)(p, players);
    });
    // ✅ 4. STATE SNAPSHOT
    const state = {};
    players.forEach((p, id) => {
        state[id] = { x: p.x, y: p.y };
    });
    // ✅ 5. BROADCAST
    players.forEach((p) => {
        if (p.ws.readyState === ws_1.default.OPEN) {
            p.ws.send(JSON.stringify({
                type: "STATE",
                players: state,
            }));
        }
    });
}, 50);
