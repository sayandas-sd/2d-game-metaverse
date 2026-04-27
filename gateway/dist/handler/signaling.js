"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleSignal = handleSignal;
function handleSignal(players, data) {
    const target = players.get(data.to);
    if (target) {
        target.ws.send(JSON.stringify({
            type: "SIGNAL",
            from: data.from,
            signal: data.signal,
        }));
    }
}
