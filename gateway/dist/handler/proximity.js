"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkProximity = checkProximity;
const ACTIVE_CALLS = new Map();
const RADIUS = 120;
const BUFFER = 40;
function checkProximity(user, players) {
    let nearest = null;
    let minDist = Infinity;
    players.forEach((other) => {
        if (other.id === user.id)
            return;
        const dx = user.x - other.x;
        const dy = user.y - other.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minDist) {
            minDist = dist;
            nearest = other;
        }
    });
    const current = ACTIVE_CALLS.get(user.id);
    // ✅ START VIDEO ONLY IF INSIDE RADIUS
    if (nearest && minDist < RADIUS && current !== nearest.id) {
        const shouldCaller = user.id < nearest.id;
        ACTIVE_CALLS.set(user.id, nearest.id);
        ACTIVE_CALLS.set(nearest.id, user.id);
        user.ws.send(JSON.stringify({
            type: "START_VIDEO",
            peer: nearest.id,
            caller: shouldCaller,
        }));
        nearest.ws.send(JSON.stringify({
            type: "START_VIDEO",
            peer: user.id,
            caller: !shouldCaller,
        }));
    }
    // ✅ STOP VIDEO ONLY IF FAR ENOUGH
    if (current) {
        const other = players.get(current);
        if (!other)
            return;
        const dx = user.x - other.x;
        const dy = user.y - other.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > RADIUS + BUFFER) {
            ACTIVE_CALLS.delete(user.id);
            ACTIVE_CALLS.delete(current);
            user.ws.send(JSON.stringify({
                type: "STOP_VIDEO",
                peer: current,
            }));
            other.ws.send(JSON.stringify({
                type: "STOP_VIDEO",
                peer: user.id,
            }));
        }
    }
}
