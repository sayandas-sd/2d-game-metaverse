import * as mediasoup from "mediasoup";

let worker: any;
let router: any;

export async function createRouter() {
  worker = await mediasoup.createWorker();

  router = await worker.createRouter({
    mediaCodecs: [
      {
        kind: "audio",
        mimeType: "audio/opus",
        clockRate: 48000,
        channels: 2,
      },
    ],
  });

  return router;
}

export function getRouter() {
  return router;
}