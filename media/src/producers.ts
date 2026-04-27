import { getPeer } from "./peers";

export async function createProducer(peerId: string, rtpParameters: any) {
  const peer = getPeer(peerId);

  const transport = peer.transports[0];

  const producer = await transport.produce({
    kind: "audio",
    rtpParameters,
  });

  peer.producers.push(producer);

  return producer;
}