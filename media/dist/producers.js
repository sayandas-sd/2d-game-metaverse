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
exports.createProducer = createProducer;
const peers_1 = require("./peers");
function createProducer(peerId, rtpParameters) {
    return __awaiter(this, void 0, void 0, function* () {
        const peer = (0, peers_1.getPeer)(peerId);
        const transport = peer.transports[0];
        const producer = yield transport.produce({
            kind: "audio",
            rtpParameters,
        });
        peer.producers.push(producer);
        return producer;
    });
}
