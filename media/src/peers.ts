export const peers = new Map<string, any>();

export function createPeer(id: string, ws: any) {
  peers.set(id, {
    ws,
    transports: [],
    producers: [],
    consumers: [],
  });
}

export function getPeer(id: string) {
  return peers.get(id);
}