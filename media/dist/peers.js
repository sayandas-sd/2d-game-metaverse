"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.peers = void 0;
exports.createPeer = createPeer;
exports.getPeer = getPeer;
exports.peers = new Map();
function createPeer(id, ws) {
    exports.peers.set(id, {
        ws,
        transports: [],
        producers: [],
        consumers: [],
    });
}
function getPeer(id) {
    return exports.peers.get(id);
}
