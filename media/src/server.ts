import { WebSocketServer } from "ws";
import { createRouter } from "./router";
import { createPeer, getPeer, peers } from "./peers";
import { createTransport } from "./transports";
import { createProducer } from "./producers";
import { createConsumer } from "./consumers";

const wss = new WebSocketServer({ port: 4000 });

let router: any;

(async () => {
  router = await createRouter();
  console.log("🎧 Mediasoup running on 4000");
})();

wss.on("connection", (ws) => {
  const peerId = Math.random().toString(36).slice(2);

  createPeer(peerId, ws);

  ws.send(JSON.stringify({ type: "WELCOME", peerId }));

  ws.on("message", async (msg) => {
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
      const transport = await createTransport(peerId);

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
      const peer = getPeer(peerId);
      await peer.transports[0].connect({
        dtlsParameters: data.dtlsParameters,
      });
    }

    // 🎤 PRODUCE
    if (data.type === "PRODUCE") {
      const producer = await createProducer(peerId, data.rtpParameters);

      // notify others
      peers.forEach((p, id) => {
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
      const consumer = await createConsumer(peerId, data.producerId);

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
  });
});