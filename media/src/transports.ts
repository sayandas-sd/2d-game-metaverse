import { getRouter } from "./router";
import { getPeer } from "./peers";

export async function createTransport(peerId: string) {
  const router = getRouter();

  const transport = await router.createWebRtcTransport({
    listenIps: [{ ip: "0.0.0.0", announcedIp: "127.0.0.1" }],
    enableUdp: true,
    enableTcp: true,
  });

  const peer = getPeer(peerId);
  peer.transports.push(transport);

  return transport;
}