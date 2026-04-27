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
exports.createConsumer = createConsumer;
const peers_1 = require("./peers");
const router_1 = require("./router");
function createConsumer(peerId, producerId) {
    return __awaiter(this, void 0, void 0, function* () {
        const router = (0, router_1.getRouter)();
        const peer = (0, peers_1.getPeer)(peerId);
        const transport = peer.transports[0];
        const consumer = yield transport.consume({
            producerId,
            rtpCapabilities: router.rtpCapabilities,
        });
        peer.consumers.push(consumer);
        return consumer;
    });
}
