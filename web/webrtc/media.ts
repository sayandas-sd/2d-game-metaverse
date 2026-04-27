export const mediaSocket = new WebSocket("ws://localhost:4000");

export function initVoice() {
  mediaSocket.onopen = () => {
    mediaSocket.send(JSON.stringify({ type: "GET_RTP_CAPS" }));
  };

  mediaSocket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    console.log("🎧 Media:", data);
  };
}