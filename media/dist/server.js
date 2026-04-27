"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const ws_1 = require("ws");
const router_1 = require("./router");
const peers_1 = require("./peers");
const transports_1 = require("./transports");
const producers_1 = require("./producers");
const consumers_1 = require("./consumers");
const wss = new ws_1.WebSocketServer({ port: 4000 });
let router;
(() => __awaiter(void 0, void 0, void 0, function* () {
    router = yield (0, router_1.createRouter)();
    console.log("🎧 Mediasoup running on 4000");
}))();
wss.on("connection", (ws) => {
    const peerId = Math.random().toString(36).slice(2);
    (0, peers_1.createPeer)(peerId, ws);
    ws.send(JSON.stringify({ type: "WELCOME", peerId }));
    ws.on("message", (msg) => __awaiter(void 0, void 0, void 0, function* () {
        const data = JSON.parse(msg.toString());
        // 🎯 GET RTP CAPS
        if (data.type === "GET_RTP_CAPS") {
            ws.send(JSON.stringify({
                type: "RTP_CAPS",
                data: router.rtpCapabilities,
            }));
        }
        // 🚀 CREATE TRANSPORT
        if (data.type === "CREATE_TRANSPORT") {
            const transport = yield (0, transports_1.createTransport)(peerId);
            ws.send(JSON.stringify({
                type: "TRANSPORT_CREATED",
                params: {
                    id: transport.id,
                    iceParameters: transport.iceParameters,
                    iceCandidates: transport.iceCandidates,
                    dtlsParameters: transport.dtlsParameters,
                },
            }));
        }
        // 🔗 CONNECT TRANSPORT
        if (data.type === "CONNECT_TRANSPORT") {
            const peer = (0, peers_1.getPeer)(peerId);
            yield peer.transports[0].connect({
                dtlsParameters: data.dtlsParameters,
            });
        }
        // 🎤 PRODUCE
        if (data.type === "PRODUCE") {
            const producer = yield (0, producers_1.createProducer)(peerId, data.rtpParameters);
            // notify others
            peers_1.peers.forEach((p, id) => {
                if (id !== peerId) {
                    p.ws.send(JSON.stringify({
                        type: "NEW_PRODUCER",
                        producerId: producer.id,
                    }));
                }
            });
            ws.send(JSON.stringify({
                type: "PRODUCED",
                id: producer.id,
            }));
        }
        // 🎧 CONSUME
        if (data.type === "CONSUME") {
            const consumer = yield (0, consumers_1.createConsumer)(peerId, data.producerId);
            ws.send(JSON.stringify({
                type: "CONSUMED",
                params: {
                    id: consumer.id,
                    producerId: data.producerId,
                    kind: consumer.kind,
                    rtpParameters: consumer.rtpParameters,
                },
            }));
        }
    }));
});
