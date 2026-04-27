import { getPeer } from "./peers";
import { getRouter } from "./router";

export async function createConsumer(peerId: string, producerId: string) {
  const router = getRouter();
  const peer = getPeer(peerId);

  const transport = peer.transports[0];

  const consumer = await transport.consume({
    producerId,
    rtpCapabilities: router.rtpCapabilities,
  });

  peer.consumers.push(consumer);

  return consumer;
}